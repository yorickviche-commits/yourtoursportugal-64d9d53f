import { describe, expect, it, vi } from 'vitest';
import { AI_APPROVALS_OFF_MESSAGE, SWITCHES, loadSwitch } from './featureSwitches';

vi.mock('@lovable.dev/mcp-js', () => ({ defineTool: (tool: unknown) => tool, ToolError: class extends Error {} }));
vi.mock('./mcp/agent', () => ({ agentIdentity: async () => null, agentActor: () => 'test' }));
vi.mock('./mcp/lead', () => ({ leadLabel: () => 'YT-test', resolveLead: async () => ({ id: 'lead' }) }));
const state = vi.hoisted(() => ({ db: null as unknown }));
vi.mock('./mcp/supabase', () => ({ supabaseForUser: () => state.db }));
import { enqueueAction } from './mcp/queue';
import listPending from './mcp/tools/list-pending-approvals';

/** Minimal client: system_settings answers with `setting`; ai_action_queue records inserts. */
const client = (setting: { data?: unknown; error?: unknown } | Error) => {
  const inserts: unknown[] = [];
  const queueRows = [{ id: 'q1', type: 'client_email', status: 'pending', payload: {} }];
  const db = { inserts, from: (table: string) => {
    if (table === 'system_settings') {
      const chain: any = { select: () => chain, eq: () => chain, maybeSingle: async () => { if (setting instanceof Error) throw setting; return setting; } };
      return chain;
    }
    const chain: any = {
      select: () => chain, eq: () => chain, order: () => chain, limit: () => chain,
      maybeSingle: async () => ({ data: null }), single: async () => ({ data: { id: 'new', status: 'pending' }, error: null }),
      insert: (row: unknown) => { inserts.push(row); return chain; },
      then: (ok: (v: unknown) => unknown) => ok({ data: queueRows, error: null }),
    };
    return chain;
  } };
  return db;
};
const ctx = { isAuthenticated: () => true, getUserId: () => 'user' } as never;
const args = { type: 'client_email' as const, title: 'T', payload: {}, idempotencyKey: 'k' };
const list = (db: unknown) => { state.db = db; return (listPending as any).handler({}, ctx); };

describe('reversible switches', () => {
  it('is off when the row is missing, false, unreadable or the read throws', async () => {
    expect(await loadSwitch(client({ data: null }), SWITCHES.aiApprovals)).toBe(false);
    expect(await loadSwitch(client({ data: { value: false } }), SWITCHES.aiApprovals)).toBe(false);
    expect(await loadSwitch(client({ data: { value: true }, error: { message: 'denied' } }), SWITCHES.ceoApproval)).toBe(false);
    expect(await loadSwitch(client(new Error('network')), SWITCHES.ceoApproval)).toBe(false);
  });

  it('is on only for true', async () => {
    expect(await loadSwitch(client({ data: { value: true } }), SWITCHES.aiApprovals)).toBe(true);
    expect(await loadSwitch(client({ data: { value: 'true' } }), SWITCHES.aiApprovals)).toBe(true);
    expect(await loadSwitch(client({ data: { value: 1 } }), SWITCHES.aiApprovals)).toBe(false);
  });
});

describe('Aprovações AI switch in the agent tools', () => {
  it('off: enqueueAction refuses with the clear message and inserts nothing', async () => {
    for (const setting of [{ data: { value: false } }, { data: null }, new Error('network')]) {
      const db = client(setting);
      await expect(enqueueAction(db as never, ctx, { id: 'lead' } as never, args)).rejects.toThrow(AI_APPROVALS_OFF_MESSAGE);
      expect(db.inserts).toHaveLength(0);
    }
  });

  it('on: enqueueAction inserts the proposal as before', async () => {
    const db = client({ data: { value: true } });
    const out = await enqueueAction(db as never, ctx, { id: 'lead' } as never, args);
    expect(out.created).toBe(true);
    expect(db.inserts).toHaveLength(1);
  });

  it('list_pending_approvals is empty with the note "desativado" when off, and lists when on', async () => {
    const off = await list(client({ data: { value: false } }));
    expect(off.structuredContent).toMatchObject({ count: 0, items: [], note: 'desativado' });
    const on = await list(client({ data: { value: true } }));
    expect(on.structuredContent.count).toBe(1);
  });
});
