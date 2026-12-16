import { beforeEach, describe, expect, it, vi } from 'vitest';
import { blankLine, costingTotals, costingWarnings } from './costing';
import { marginAnalysis, marginTargetsFrom, marginWarnings } from '../marginReference';

const mocks = vi.hoisted(() => ({ save: vi.fn(), days: [] as unknown[], audit: vi.fn(), ceo: false }));
vi.mock('@lovable.dev/mcp-js', () => ({ defineTool: (tool: unknown) => tool, ToolError: class extends Error {} }));
vi.mock('./supabase', () => ({ supabaseForUser: () => ({
  from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { public_token: 'test', language: 'pt', value: 20 } }) }) }) }) }),
}) }));
vi.mock('./lead', () => ({
  resolveLead: async () => ({ id: 'test-lead', yt_id: 'YT-test', status: 'new', nethunt_stage: 'SALES - New Lead', client_name: 'Test', email: 'test@example.com', phone: '123', travel_dates: '2027-01-01', travel_end_date: '2027-01-01', number_of_days: 1, pax: 2, language: 'pt', destination: 'Porto', assigned_agents: ['test'] }),
  leadLabel: () => 'YT-test', liveVersion: () => 0, auditLead: mocks.audit,
}));
vi.mock('./agent', () => ({ resolveWriteVersion: async () => 0 }));
vi.mock('./travelPlan', () => ({ loadPlan: async () => ({ plan: { days: [{ day_number: 1 }] } }), planWarnings: () => [] }));
vi.mock('./costing', async (importOriginal) => ({
  ...await importOriginal<typeof import('./costing')>(),
  loadCosting: async () => mocks.days,
  loadMarginTargets: async () => ({ accommodation_markup: 15, itinerary_markup: 30 }),
  loadCeoApprovalEnabled: async () => mocks.ceo,
  saveCostingDay: mocks.save,
  paymentsSummary: async () => 0,
}));
import upsert from './tools/upsert-costing-lines';
import validate from './tools/validate-lead';

const context = { isAuthenticated: () => true } as never;
const run = (tool: unknown, input: unknown) => (tool as { handler: (input: unknown, ctx: unknown) => Promise<{ structuredContent: any }> }).handler(input, context);

describe('margin is advisory for every lead', () => {
  beforeEach(() => { mocks.days = []; mocks.ceo = false; vi.clearAllMocks(); });

  it('saves a SALES costing at 10% markup without an override or reason', async () => {
    const result = await run(upsert, { lines: [{ day_number: 0, description: 'Hotel', price_adults: 100, margin_percent: 10 }] });
    expect(mocks.save).toHaveBeenCalledOnce();
    expect(result.structuredContent.totals.margin_percent).toBe(9.09);
    expect(result.structuredContent.warnings).toHaveLength(2);
  });

  it('accepts legacy allow_below_min_margin=true without a reason', async () => {
    await run(upsert, { allow_below_min_margin: true, lines: [{ day_number: 0, description: 'Hotel', price_adults: 100, margin_percent: 15 }] });
    expect(mocks.save).toHaveBeenCalledOnce();
  });

  it('low margin does not invalidate an otherwise complete SALES lead', async () => {
    mocks.days = [{ day_number: 1, title: 'Test', items: [blankLine({ description: 'Hotel', priceAdults: 100, marginPercent: 10 })] }];
    const result = await run(validate, {});
    expect(result.structuredContent.ready).toBe(true);
    expect(result.structuredContent.inconsistencies).toEqual([]);
    expect(result.structuredContent.warnings).toHaveLength(2);
  });

  it('CEO approval on: required strictly above €8000 even with low margin', () => {
    const totals = (net: number) => costingTotals([{ day_number: 0, title: 'Hotel', items: [blankLine({ priceAdults: net, marginPercent: 0 })] }], undefined, true);
    expect(totals(8000).requires_ceo_approval).toBe(false);
    expect(totals(8000.01).requires_ceo_approval).toBe(true);
    expect(totals(8000.01).ceo_threshold_eur).toBe(8000);
  });

  it('CEO approval off (default): never required, threshold kept', () => {
    const t = costingTotals([{ day_number: 0, title: 'Hotel', items: [blankLine({ priceAdults: 20000, marginPercent: 0 })] }]);
    expect(t.requires_ceo_approval).toBe(false);
    expect(t.ceo_threshold_eur).toBe(8000);
  });

  it('tools show CEO notices only while the switch is on', async () => {
    const lines = [{ day_number: 0, description: 'Hotel', price_adults: 9000, margin_percent: 15 }];
    const off = await run(upsert, { lines });
    expect(off.structuredContent.requires_ceo_approval).toBe(false);
    expect(off.structuredContent.note).toBeNull();
    mocks.days = [{ day_number: 1, title: 'Test', items: [blankLine({ description: 'Hotel', priceAdults: 9000, marginPercent: 30 })] }];
    expect(JSON.stringify((await run(validate, {})).structuredContent)).not.toContain('CEO approval');
    mocks.ceo = true;
    expect(JSON.stringify((await run(validate, {})).structuredContent)).toContain('CEO approval required');
    mocks.days = [];
    const on = await run(upsert, { lines });
    expect(on.structuredContent.requires_ceo_approval).toBe(true);
    expect(on.structuredContent.note).toContain('CEO approval');
  });

  it('YT5233: hotels at 15% and itinerary at 30% give expected profit 4162.18 with no warning', () => {
    const days = [
      { day_number: 0, title: 'Alojamentos', items: [blankLine({ priceAdults: 6987.84, marginPercent: 15 }), blankLine({ priceAdults: 1638.94, marginPercent: 0, status: 'opcionais' })] },
      { day_number: 1, title: 'Porto', items: [blankLine({ priceAdults: 10380, marginPercent: 30 })] },
    ];
    const t = costingTotals(days);
    expect(t.net_eur).toBe(17367.84);
    expect(t.pvp_eur).toBe(21530.02);
    expect(t.profit_eur).toBe(4162.18);
    expect(t.expected_profit_eur).toBe(4162.18);
    expect(t.combined_margin_percent).toBe(19.33);
    expect(t.targets).toEqual({ accommodation_markup: 15, itinerary_markup: 30 });
    expect(costingWarnings(days, t.targets)).toEqual([]);
  });

  it('warns on a hotel line below 15% and profit below expected, never on combined margin alone', () => {
    const days = [{ day: 0, items: [blankLine({ description: 'Hotel', priceAdults: 100, marginPercent: 10 })] }, { day: 1, items: [blankLine({ priceAdults: 100, marginPercent: 30 })] }];
    const w = marginWarnings(days);
    expect(w).toHaveLength(2);
    expect(marginAnalysis(days).profit_vs_expected_eur).toBe(-5);
  });

  it('itinerary line at 25% is below the 30% target', () => {
    expect(marginWarnings([{ day: 2, items: [blankLine({ priceAdults: 100, marginPercent: 25 })] }])).toHaveLength(2);
  });

  it('uses configured targets with 15/30 defaults', () => {
    expect(marginTargetsFrom([])).toEqual({ accommodation_markup: 15, itinerary_markup: 30 });
    expect(marginTargetsFrom([{ key: 'accommodation_markup_target', value: '12' }]).accommodation_markup).toBe(12);
  });
});
