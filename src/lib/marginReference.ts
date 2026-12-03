/** Per-category markup targets (markup over net). Advisory only: never block anything. */
export interface MarginTargets { accommodation_markup: number; itinerary_markup: number }
export const DEFAULT_MARGIN_TARGETS: MarginTargets = { accommodation_markup: 15, itinerary_markup: 30 };
export const MARGIN_TARGET_KEYS = { accommodation_markup: 'accommodation_markup_target', itinerary_markup: 'itinerary_markup_target' } as const;

export function targetValue(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function marginTargetsFrom(rows: { key: string; value: unknown }[] | null | undefined): MarginTargets {
  const get = (k: string) => rows?.find((r) => r.key === k)?.value;
  return {
    accommodation_markup: targetValue(get(MARGIN_TARGET_KEYS.accommodation_markup), DEFAULT_MARGIN_TARGETS.accommodation_markup),
    itinerary_markup: targetValue(get(MARGIN_TARGET_KEYS.itinerary_markup), DEFAULT_MARGIN_TARGETS.itinerary_markup),
  };
}

type MarginItem = { description?: string; netTotal: number; pvpTotal: number; marginPercent: number; status: string };
type MarginDay = { day?: number; day_number?: number; items: MarginItem[] };
const dayNo = (d: MarginDay) => d.day ?? d.day_number ?? 1;
export const isAccommodationBlock = (d: MarginDay) => dayNo(d) === 0;
export const lineTarget = (d: MarginDay, t: MarginTargets) => isAccommodationBlock(d) ? t.accommodation_markup : t.itinerary_markup;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Category totals for base lines (optional=false) or optional lines (optional=true). */
export function marginAnalysis(days: MarginDay[], targets: MarginTargets = DEFAULT_MARGIN_TARGETS, optional = false) {
  const acc = { net: 0, pvp: 0 }, itin = { net: 0, pvp: 0 };
  for (const day of days) for (const item of day.items) {
    if (item.status === 'eliminar' || (item.status === 'opcionais') !== optional) continue;
    const b = isAccommodationBlock(day) ? acc : itin;
    b.net += item.netTotal; b.pvp += item.pvpTotal;
  }
  const markup = (b: typeof acc) => b.net > 0 ? r2((b.pvp - b.net) / b.net * 100) : null;
  const net = acc.net + itin.net, pvp = acc.pvp + itin.pvp;
  const expected = acc.net * targets.accommodation_markup / 100 + itin.net * targets.itinerary_markup / 100;
  return {
    accommodation_net: r2(acc.net), accommodation_pvp: r2(acc.pvp), accommodation_markup_percent: markup(acc),
    itinerary_net: r2(itin.net), itinerary_pvp: r2(itin.pvp), itinerary_markup_percent: markup(itin),
    net_eur: r2(net), pvp_eur: r2(pvp),
    expected_profit_eur: r2(expected), profit_eur: r2(pvp - net), profit_vs_expected_eur: r2(pvp - net - expected),
    combined_margin_percent: pvp > 0 ? r2((pvp - net) / pvp * 100) : 0,
    targets: { ...targets },
  };
}
export type MarginAnalysis = ReturnType<typeof marginAnalysis>;

/** True when a line's markup is below the target of its category (0.005 tolerance). */
export function lineBelowTarget(day: MarginDay, item: MarginItem, t: MarginTargets): boolean {
  if (item.status === 'eliminar' || item.netTotal <= 0) return false;
  return item.marginPercent < lineTarget(day, t) - 0.005;
}

export function marginWarnings(days: MarginDay[], t: MarginTargets = DEFAULT_MARGIN_TARGETS): string[] {
  const out: string[] = [];
  for (const day of days) for (const item of day.items) if (lineBelowTarget(day, item, t)) {
    const cat = isAccommodationBlock(day) ? 'Alojamento' : `Dia ${dayNo(day)}`;
    out.push(`${cat} · "${item.description || 'linha'}": markup ${item.marginPercent}% abaixo do alvo de ${lineTarget(day, t)}%.`);
  }
  const p = profitWarning(marginAnalysis(days, t));
  if (p) out.push(p);
  return out;
}

export function profitWarning(a: MarginAnalysis): string | null {
  if (a.net_eur <= 0 || a.profit_vs_expected_eur >= -0.005) return null;
  return `Lucro ${a.profit_eur.toFixed(2)} € abaixo do esperado ${a.expected_profit_eur.toFixed(2)} € (${a.profit_vs_expected_eur.toFixed(2)} €).`;
}
