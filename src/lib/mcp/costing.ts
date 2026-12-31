import { ToolError } from "@lovable.dev/mcp-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BUSINESS_CONFIG } from "../../lib/businessConfig";
import type { LeadRow } from "./lead";
import { SWITCHES, loadSwitch } from "../featureSwitches";
import { DEFAULT_MARGIN_TARGETS, MARGIN_TARGET_KEYS, marginAnalysis, marginTargetsFrom, marginWarnings, type MarginTargets } from "../marginReference";

/**
 * Server-side mirror of LeadCostingEditor: the costing lives in
 * `lead_costing_data` as one row per day holding an array of lines. Day 0 is the
 * accommodation block, lines with status "opcionais" are optional extras that
 * stay out of the base totals, and "eliminar" lines are excluded as well.
 */

export type PricingType = "total" | "per_person" | "per_night";
export type LineStatus = "neutro" | "aceite" | "eliminar" | "opcionais";

export interface CostLine {
  id: string;
  description: string;
  supplier: string;
  pricingType: PricingType;
  numAdults: number;
  priceAdults: number;
  numChildren: number;
  priceChildren: number;
  netTotal: number;
  marginPercent: number;
  pvpTotal: number;
  profit: number;
  status: LineStatus;
  notes: unknown[];
  costLayer?: string;
  isProtocol?: boolean;
  isFixedRate?: boolean;
}

export interface CostDay {
  day_number: number;
  title: string;
  items: CostLine[];
}

export const ACCOMMODATION_DAY = 0;

/** Same arithmetic as calcItem() in LeadCostingEditor. */
export function calcLine(line: CostLine): CostLine {
  let netTotal: number;
  if (line.pricingType === "per_night") {
    netTotal = line.priceAdults * (line.numAdults || 0);
  } else if (line.pricingType === "per_person") {
    netTotal = line.priceAdults * line.numAdults + line.priceChildren * line.numChildren;
  } else {
    netTotal = line.priceAdults;
  }
  const pvpTotal = netTotal * (1 + line.marginPercent / 100);
  return { ...line, netTotal, pvpTotal, profit: pvpTotal - netTotal };
}

export function blankLine(partial: Partial<CostLine>): CostLine {
  return calcLine({
    id: partial.id || `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    description: partial.description || "",
    supplier: partial.supplier || "",
    pricingType: partial.pricingType || "total",
    numAdults: partial.numAdults ?? 0,
    priceAdults: partial.priceAdults ?? 0,
    numChildren: partial.numChildren ?? 0,
    priceChildren: partial.priceChildren ?? 0,
    netTotal: 0,
    marginPercent: partial.marginPercent ?? BUSINESS_CONFIG.DEFAULT_MARGIN_PERCENT,
    pvpTotal: 0,
    profit: 0,
    status: partial.status || "neutro",
    notes: partial.notes || [],
    costLayer: partial.costLayer,
    isProtocol: partial.isProtocol,
    isFixedRate: partial.isFixedRate,
  });
}

export async function loadCosting(
  supabase: SupabaseClient,
  lead: LeadRow,
  version: number,
): Promise<CostDay[]> {
  const { data, error } = await supabase
    .from("lead_costing_data")
    .select("day_number, title, items")
    .eq("lead_id", lead.id)
    .eq("version", version)
    .order("day_number", { ascending: true });
  if (error) throw new ToolError(error.message);
  return ((data ?? []) as any[]).map((row) => ({
    day_number: Number(row.day_number),
    title: String(row.title ?? ""),
    items: (Array.isArray(row.items) ? row.items : []).map((i: CostLine) => calcLine(i)),
  }));
}

export async function saveCostingDay(
  supabase: SupabaseClient,
  lead: LeadRow,
  version: number,
  day: CostDay,
): Promise<void> {
  const { data: existing } = await supabase
    .from("lead_costing_data")
    .select("id")
    .eq("lead_id", lead.id)
    .eq("version", version)
    .eq("day_number", day.day_number)
    .maybeSingle();

  const payload = {
    lead_id: lead.id,
    version,
    day_number: day.day_number,
    title: day.title || (day.day_number === ACCOMMODATION_DAY ? "Alojamento" : `Dia ${day.day_number}`),
    items: day.items as never,
  };

  const { error } = existing
    ? await supabase.from("lead_costing_data").update(payload as never).eq("id", (existing as any).id)
    : await supabase.from("lead_costing_data").insert(payload as never);
  if (error) throw new ToolError(error.message);
}

const counts = (days: CostDay[], optional: boolean) =>
  days.flatMap((d) => d.items).filter((i) =>
    optional ? i.status === "opcionais" : i.status !== "opcionais" && i.status !== "eliminar",
  );

export interface CostingTotals {
  net_eur: number;
  pvp_eur: number;
  profit_eur: number;
  /** Combined margin over PVP — informative only, never a warning on its own. */
  margin_percent: number;
  combined_margin_percent: number;
  accommodation_net: number;
  accommodation_pvp: number;
  itinerary_net: number;
  itinerary_pvp: number;
  expected_profit_eur: number;
  profit_vs_expected_eur: number;
  targets: MarginTargets;
  optionals_pvp_eur: number;
  optionals: { accommodation_net: number; accommodation_pvp: number; itinerary_net: number; itinerary_pvp: number; expected_profit_eur: number; profit_eur: number; profit_vs_expected_eur: number };
  requires_ceo_approval: boolean;
  ceo_threshold_eur: number;
}

/** CEO approval switch (system_settings); off when missing or unreadable. */
export const loadCeoApprovalEnabled = (supabase: SupabaseClient) => loadSwitch(supabase, SWITCHES.ceoApproval);

export function costingTotals(days: CostDay[], targets: MarginTargets = DEFAULT_MARGIN_TARGETS, ceoApprovalEnabled = false): CostingTotals {
  const a = marginAnalysis(days, targets);
  const o = marginAnalysis(days, targets, true);
  return {
    net_eur: a.net_eur,
    pvp_eur: a.pvp_eur,
    profit_eur: a.profit_eur,
    margin_percent: a.combined_margin_percent,
    combined_margin_percent: a.combined_margin_percent,
    accommodation_net: a.accommodation_net,
    accommodation_pvp: a.accommodation_pvp,
    itinerary_net: a.itinerary_net,
    itinerary_pvp: a.itinerary_pvp,
    expected_profit_eur: a.expected_profit_eur,
    profit_vs_expected_eur: a.profit_vs_expected_eur,
    targets: a.targets,
    optionals_pvp_eur: o.pvp_eur,
    optionals: { accommodation_net: o.accommodation_net, accommodation_pvp: o.accommodation_pvp, itinerary_net: o.itinerary_net, itinerary_pvp: o.itinerary_pvp, expected_profit_eur: o.expected_profit_eur, profit_eur: o.profit_eur, profit_vs_expected_eur: o.profit_vs_expected_eur },
    requires_ceo_approval: ceoApprovalEnabled && a.pvp_eur > BUSINESS_CONFIG.CEO_APPROVAL_THRESHOLD_EUR,
    ceo_threshold_eur: BUSINESS_CONFIG.CEO_APPROVAL_THRESHOLD_EUR,
  };
}

/** Manual total PVP of ONE version (null = use the calculated total). `lead_versions` is the source; `leads` mirrors LIVE. */
export async function loadPvpOverride(supabase: SupabaseClient, lead: LeadRow, version: number): Promise<number | null> {
  const { data } = await supabase
    .from("lead_versions")
    .select("pvp_override")
    .eq("lead_id", lead.id)
    .eq("version", version)
    .maybeSingle();
  const raw = data ? (data as any).pvp_override : version === Number(lead.active_version ?? 0) ? (lead as any).pvp_override : null;
  return raw == null ? null : Number(raw);
}

export async function loadMarginTargets(supabase: SupabaseClient): Promise<MarginTargets> {
  const { data } = await supabase.from("system_settings").select("key, value")
    .eq("category", "operations").in("key", Object.values(MARGIN_TARGET_KEYS));
  // An unavailable advisory setting must not prevent costing writes.
  return marginTargetsFrom(data as { key: string; value: unknown }[] | null);
}

/** Advisory per-line and profit-vs-expected warnings (base lines; never blocking). */
export function costingWarnings(days: CostDay[], targets: MarginTargets): string[] {
  return marginWarnings(days.map((d) => ({ ...d, items: d.items.filter((i) => i.status !== "opcionais") })), targets);
}

export async function paymentsSummary(supabase: SupabaseClient, lead: LeadRow) {
  const { data } = await supabase.from("lead_payments").select("amount").eq("lead_id", lead.id);
  const deposited = ((data ?? []) as any[]).reduce((s, p) => s + Number(p.amount || 0), 0);
  return Math.round(deposited * 100) / 100;
}
