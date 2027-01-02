// Regras puras do Portal do Guia (saldo, valores, pontualidade, próximo passo).

export interface GuideEntry {
  id: string;
  kind: 'expense' | 'receipt';
  category: string | null;
  description: string | null;
  amount_cents: number;
  photo_path: string | null;
  checked: boolean;
  ops_effect: { action: 'fill' | 'new'; line?: string; applied: boolean } | null;
}
export interface GuideVehicleLog {
  kind: 'pickup' | 'return';
  logged_at: string;
  km: number;
  damage: string | null; fuel: string | null; interior: string | null; exterior: string | null; keys: string | null;
  photos: string[];
}
export interface GuidePendingChange { field: string; old: unknown; new: unknown }
export interface GuideService {
  id: string;
  date: string | null;
  status: string;
  is_test: boolean;
  title: string | null;
  client: string | null;
  ref: string | null;
  pickup_time: string | null;
  pickup_location: string | null;
  expected_end: string | null;
  duration: 'full' | 'half';
  fee_cents: number;
  mbway_cents: number;
  note: string | null;
  vehicle_kind: 'company' | 'own' | 'none';
  vehicle: string | null;
  vehicle_pickup_time: string | null;
  vehicle_pickup_place: string | null;
  vehicle_return_place: string | null;
  departed_at: string | null;
  arrived_at: string | null;
  programme: { h?: string; t: string }[];
  pending_changes: GuidePendingChange[];
  vehicle_logs: GuideVehicleLog[];
  entries: GuideEntry[];
}

export const EXPENSE_CATEGORIES = ['Refeição do guia', 'Portagens', 'Estacionamento', 'Lavagem', 'Bilhetes', 'Águas e snacks', 'Outros'] as const;

/** "12,50" | "12.5" | "12" → cêntimos; inválido ou ≤ 0 → null. */
export function parseAmountCents(text: string): number | null {
  const clean = text.trim().replace(/\s|€/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents > 0 ? cents : null;
}

export function formatEur(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const euros = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${sign}${euros},${String(abs % 100).padStart(2, '0')} €`;
}

export interface ServiceTotals { fee: number; expenses: number; mbway: number; received: number; balance: number }

/** Saldo a receber pelo guia = honorário + despesas pagas por ele − MB Way já recebido − recebido dos clientes. */
export function serviceTotals(s: Pick<GuideService, 'fee_cents' | 'mbway_cents' | 'entries'>): ServiceTotals {
  const expenses = s.entries.filter(e => e.kind === 'expense').reduce((a, e) => a + e.amount_cents, 0);
  const received = s.entries.filter(e => e.kind === 'receipt').reduce((a, e) => a + e.amount_cents, 0);
  return { fee: s.fee_cents, expenses, mbway: s.mbway_cents, received, balance: s.fee_cents + expenses - s.mbway_cents - received };
}

/** Serviços fechados (chegada registada) do mês "YYYY-MM". */
export const closedInMonth = (services: GuideService[], ym: string) =>
  services.filter(s => !!s.arrived_at && (s.date ?? '').startsWith(ym));

export function monthTotals(services: GuideService[], ym: string): ServiceTotals {
  return closedInMonth(services, ym).map(serviceTotals).reduce(
    (a, t) => ({ fee: a.fee + t.fee, expenses: a.expenses + t.expenses, mbway: a.mbway + t.mbway, received: a.received + t.received, balance: a.balance + t.balance }),
    { fee: 0, expenses: 0, mbway: 0, received: 0, balance: 0 },
  );
}

/** Hora "HH:MM" em Lisboa de um instante ISO. */
export function lisbonTime(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));
}

/** Minutos de diferença entre a hora real (Lisboa) e a prevista "HH:MM"; positivo = depois. */
export function minutesLate(planned: string | null | undefined, actualIso: string | null | undefined): number | null {
  const real = lisbonTime(actualIso);
  if (!planned || !real) return null;
  const toMin = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3, 5));
  return toMin(real) - toMin(planned);
}

export type NextStep = 'vehicle_pickup' | 'out' | 'in' | 'vehicle_return' | null;

/** O passo que o guia tem de dar a seguir neste serviço. Saída e chegada só no dia (ou em teste). */
export function nextStep(s: GuideService, today: string): NextStep {
  const company = s.vehicle_kind === 'company';
  const has = (k: 'pickup' | 'return') => s.vehicle_logs.some(v => v.kind === k);
  const canClock = s.is_test || s.date === today;
  if (company && !has('pickup') && !s.departed_at) return 'vehicle_pickup';
  if (!s.departed_at) return canClock ? 'out' : null;
  if (!s.arrived_at) return canClock ? 'in' : null;
  if (company && has('pickup') && !has('return')) return 'vehicle_return';
  return null;
}

/** Viatura da empresa levantada e ainda por entregar. */
const vehicleOut = (s: GuideService) =>
  s.vehicle_kind === 'company' && s.vehicle_logs.some(v => v.kind === 'pickup') && !s.vehicle_logs.some(v => v.kind === 'return');

const isUpcoming = (s: GuideService, today: string) => (!s.arrived_at && (s.date ?? '') >= today) || vehicleOut(s);

export const upcomingServices = (services: GuideService[], today: string) =>
  services.filter(s => isUpcoming(s, today)).sort((a, b) => `${a.date}${a.pickup_time ?? ''}`.localeCompare(`${b.date}${b.pickup_time ?? ''}`));

export const pastServices = (services: GuideService[], today: string) =>
  services.filter(s => !isUpcoming(s, today)).sort((a, b) => `${b.date}`.localeCompare(`${a.date}`));

export function matchesSearch(s: GuideService, q: string): boolean {
  const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const needle = norm(q.trim());
  if (!needle) return true;
  return norm([s.title, s.client, s.ref].filter(Boolean).join(' ')).includes(needle);
}

/** Linhas de texto "09:30 Visita à quinta" ↔ programa guardado. */
export function parseProgramme(text: string): { h?: string; t: string }[] {
  return text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(/^(\d{1,2})[:h](\d{2})\s+(.*)$/);
    return m ? { h: `${m[1].padStart(2, '0')}:${m[2]}`, t: m[3] } : { t: l };
  });
}
export const programmeToText = (p: { h?: string; t: string }[] | null | undefined) =>
  (p ?? []).map(i => (i.h ? `${i.h} ${i.t}` : i.t)).join('\n');
