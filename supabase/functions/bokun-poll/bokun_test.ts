// Rules for which Bókun bookings become leads. Uses an in-memory database: no network, no real leads.
import { normalizeBooking, applyBooking, importableUnknown, bookingState } from '../_shared/bokun.ts';

function assertEquals(a: unknown, b: unknown, m = '') {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
}
const NOW = Date.UTC(2026, 11, 29);
const HOLD = 'hold-b3c386f5-0000-4000-8000-000000000000';
/** Shape of a booking-search item as returned by the live API: status only on productBookings. */
function booking(status: string, o: { code?: string; first?: string; last?: string; created?: number } = {}) {
  return {
    confirmationCode: o.code ?? 'VIA-1', creationDate: o.created ?? NOW - 3600000, currency: 'EUR',
    customer: { firstName: o.first ?? 'Ana', lastName: o.last ?? 'Silva', email: 'ana@example.com' },
    productBookings: [{ status, product: { title: 'Douro' }, startDate: NOW + 20 * 86400000, endDate: NOW + 20 * 86400000, totalParticipants: 2 }],
  };
}
function fakeDB(leads: any[] = []) {
  const log = { inserts: 0, updates: 0, queued: 0 };
  const sb = {
    from(_t: string) {
      let op = 'read', row: any = null, code = '', id = '';
      const q: any = {
        select() { return q; },
        eq(k: string, v: string) { if (k === 'id') id = v; else code = v; return q; },
        insert(r: any) { op = 'insert'; row = r; return q; },
        update(r: any) { op = 'update'; row = r; return q; },
        maybeSingle() { return Promise.resolve({ data: leads.find((l) => l.bokun_confirmation_code === code) ?? null, error: null }); },
        single() { const l = { id: `lead-${leads.length + 1}`, ...row }; leads.push(l); log.inserts++; return Promise.resolve({ data: { id: l.id }, error: null }); },
        then(res: any, rej: any) {
          if (op === 'update') { Object.assign(leads.find((l) => l.id === id), row); log.updates++; }
          return Promise.resolve({ data: null, error: null }).then(res, rej);
        },
      };
      return q;
    },
    rpc() { log.queued++; return Promise.resolve({ data: null, error: null }); },
  };
  return { sb, leads, log };
}
const apply = (db: ReturnType<typeof fakeDB>, it: any) => applyBooking(db.sb, normalizeBooking(it));

Deno.test('RESERVED Viator hold creates no lead', async () => {
  const db = fakeDB();
  const r = await apply(db, booking('RESERVED', { first: 'Viator', last: HOLD }));
  assertEquals(r.result, 'skipped'); assertEquals(db.leads.length, 0); assertEquals(db.log, { inserts: 0, updates: 0, queued: 0 });
});

Deno.test('same code later CONFIRMED creates exactly one lead, also through the full scan', async () => {
  const db = fakeDB();
  const hold = booking('RESERVED', { first: 'Viator', last: HOLD });
  await apply(db, hold);
  assertEquals(importableUnknown(hold, NOW), false, 'hold in full scan');
  const confirmed = booking('CONFIRMED');
  assertEquals(importableUnknown(confirmed, NOW), true, 'recent confirmed in full scan');
  assertEquals(importableUnknown(booking('CONFIRMED', { created: NOW - 8 * 86400000 }), NOW), false, 'older history');
  assertEquals((await apply(db, confirmed)).result, 'created');
  assertEquals((await apply(db, confirmed)).result, 'unchanged');
  assertEquals(db.leads.length, 1); assertEquals(db.log.queued, 1);
});

Deno.test('a confirmed booking still named "Viator hold-" creates no lead', async () => {
  const db = fakeDB();
  const it = booking('CONFIRMED', { first: 'Viator', last: HOLD });
  assertEquals((await apply(db, it)).result, 'skipped'); assertEquals(importableUnknown(it, NOW), false); assertEquals(db.leads.length, 0);
});

Deno.test('timed out, aborted or unknown status with no lead does nothing', async () => {
  for (const st of ['TIMEOUT', 'ABORTED', 'ERROR', 'SOMETHING_NEW', '']) {
    const db = fakeDB();
    assertEquals((await apply(db, booking(st))).result, 'skipped', st); assertEquals(db.log, { inserts: 0, updates: 0, queued: 0 }, st);
  }
  assertEquals(bookingState(undefined, []), 'unknown');
});

Deno.test('CONFIRMED is created as before', async () => {
  const db = fakeDB();
  const r = await apply(db, booking('CONFIRMED'));
  assertEquals(r.result, 'created');
  const l = db.leads[0];
  assertEquals([l.status, l.nethunt_stage, l.created_via, l.client_name, l.bokun_confirmation_code, l.source, l.pax],
    ['won', 'OPERATIONS - Deposit/Payment Received', 'bokun', 'Ana Silva', 'VIA-1', 'ota', 2]);
});

Deno.test('CANCELLED on an existing lead archives it as before', async () => {
  const db = fakeDB();
  await apply(db, booking('CONFIRMED'));
  const r = await apply(db, booking('CANCELLED'));
  assertEquals(r.result, 'cancelled');
  const l = db.leads[0];
  assertEquals([l.status, l.nethunt_stage, l.tags], ['lost', 'OPERATIONS - Archive', ['Cancelado']]);
  if (!l.notes.includes('ESTADO: CANCELADO NA BÓKUN')) throw new Error('missing cancel note');
});

Deno.test('RESERVED or TIMEOUT never changes an existing confirmed lead', async () => {
  const db = fakeDB();
  await apply(db, booking('CONFIRMED'));
  const before = JSON.stringify(db.leads[0]);
  assertEquals((await apply(db, booking('RESERVED'))).result, 'skipped');
  assertEquals((await apply(db, booking('TIMEOUT'))).result, 'skipped');
  assertEquals(JSON.stringify(db.leads[0]), before); assertEquals(db.log.updates, 0);
});

Deno.test('timed-out hold archives only the open lead this sync created for it', async () => {
  const mk = (o: any) => ({ id: 'L', bokun_confirmation_code: 'VIA-1', created_via: 'bokun', client_name: `Viator ${HOLD}`, status: 'won', nethunt_stage: 'OPERATIONS - Deposit/Payment Received', tags: [], notes: '', bokun_hash: 'old', ...o });
  const timeout = booking('TIMEOUT', { first: 'Viator', last: HOLD });
  const open = fakeDB([mk({})]);
  assertEquals((await apply(open, timeout)).result, 'cancelled');
  assertEquals([open.leads[0].status, open.leads[0].nethunt_stage], ['lost', 'OPERATIONS - Archive']);
  for (const other of [mk({ status: 'lost', nethunt_stage: 'OPERATIONS - Archive' }), mk({ created_via: 'manual' }), mk({ client_name: 'Ana Silva' })]) {
    const db = fakeDB([other]);
    await apply(db, timeout);
    assertEquals(db.log.updates, 0, other.client_name + other.created_via + other.status);
  }
});
