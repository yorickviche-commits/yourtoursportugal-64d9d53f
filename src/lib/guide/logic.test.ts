import { describe, expect, it } from 'vitest';
import { closedInMonth, formatEur, minutesLate, monthTotals, nextStep, parseAmountCents, parseProgramme, serviceTotals, type GuideService } from './logic';

const svc = (p: Partial<GuideService>): GuideService => ({
  id: 's', date: '2027-01-06', status: 'confirmed', is_test: false, title: 'Douro', client: 'A', ref: 'YT1', pickup_time: '09:00',
  pickup_location: null, expected_end: null, duration: 'full', fee_cents: 13500, mbway_cents: 2000, note: null, vehicle_kind: 'none',
  vehicle: null, vehicle_pickup_time: null, vehicle_pickup_place: null, vehicle_return_place: null, departed_at: null, arrived_at: null,
  programme: [], pending_changes: [], vehicle_logs: [], entries: [], ...p,
});
const entry = (kind: 'expense' | 'receipt', amount_cents: number) =>
  ({ id: String(amount_cents), kind, category: null, description: null, amount_cents, photo_path: null, checked: false, ops_effect: null });

describe('valor escrito pelo guia', () => {
  it('aceita vírgula ou ponto e recusa zero ou texto', () => {
    expect(parseAmountCents('12,50')).toBe(1250);
    expect(parseAmountCents('12.5')).toBe(1250);
    expect(parseAmountCents('7')).toBe(700);
    expect(parseAmountCents('0')).toBeNull();
    expect(parseAmountCents('abc')).toBeNull();
    expect(parseAmountCents('1,234')).toBeNull();
  });
  it('formata em euros', () => {
    expect(formatEur(123456)).toBe('1 234,56 €');
    expect(formatEur(-50)).toBe('-0,50 €');
  });
});

describe('saldo do guia', () => {
  it('honorário + despesas pagas por ele − MB Way recebido − recebido dos clientes', () => {
    const t = serviceTotals(svc({ entries: [entry('expense', 1450), entry('expense', 500), entry('receipt', 3000)] }));
    expect(t).toEqual({ fee: 13500, expenses: 1950, mbway: 2000, received: 3000, balance: 10450 });
  });
  it('o saldo do mês só conta serviços fechados desse mês', () => {
    const list = [
      svc({ id: 'a', arrived_at: '2027-01-06T18:00:00Z' }),
      svc({ id: 'b' }),
      svc({ id: 'c', date: '2027-02-01', arrived_at: '2027-02-01T18:00:00Z' }),
    ];
    expect(closedInMonth(list, '2027-01').map(s => s.id)).toEqual(['a']);
    expect(monthTotals(list, '2027-01').balance).toBe(11500);
  });
});

describe('saída e chegada', () => {
  it('só no dia do serviço, ou em qualquer dia num serviço de teste', () => {
    expect(nextStep(svc({}), '2027-01-06')).toBe('out');
    expect(nextStep(svc({}), '2027-01-05')).toBeNull();
    expect(nextStep(svc({ is_test: true }), '2027-01-05')).toBe('out');
    expect(nextStep(svc({ departed_at: '2027-01-06T09:00:00Z' }), '2027-01-06')).toBe('in');
  });
  it('com viatura da empresa, levanta antes de sair e entrega depois de chegar', () => {
    const pickup = { kind: 'pickup' as const, logged_at: '', km: 1, damage: null, fuel: null, interior: null, exterior: null, keys: null, photos: [] };
    expect(nextStep(svc({ vehicle_kind: 'company' }), '2027-01-06')).toBe('vehicle_pickup');
    expect(nextStep(svc({ vehicle_kind: 'company', vehicle_logs: [pickup] }), '2027-01-06')).toBe('out');
    expect(nextStep(svc({ vehicle_kind: 'company', vehicle_logs: [pickup], departed_at: 'x', arrived_at: 'y' }), '2027-01-06')).toBe('vehicle_return');
  });
  it('compara a hora real em Lisboa com a prevista', () => {
    expect(minutesLate('09:00', '2027-01-06T09:05:00Z')).toBe(5);
    expect(minutesLate('09:00', '2027-07-06T07:50:00Z')).toBe(-10); // verão: Lisboa = UTC+1
    expect(minutesLate(null, '2027-01-06T09:05:00Z')).toBeNull();
  });
});

describe('programa', () => {
  it('lê a hora no início da linha', () => {
    expect(parseProgramme('9:30 Quinta\nAlmoço\n\n14h00 Barco')).toEqual([{ h: '09:30', t: 'Quinta' }, { t: 'Almoço' }, { h: '14:00', t: 'Barco' }]);
  });
});
