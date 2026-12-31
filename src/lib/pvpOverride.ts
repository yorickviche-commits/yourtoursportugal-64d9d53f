// Regras do PVP total manual (pvp_override) — partilhadas pelo editor de Custos e pelo MCP.
// O TOTAL PVP escrito à mão é a fonte de verdade: nunca é recalculado a partir
// do PVP/pessoa arredondado.

const parse = (text: string): number | null => {
  const v = parseFloat(String(text ?? '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(v) && v >= 0 ? v : null;
};
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Total em vigor: o valor manual quando existe, senão o calculado pelas linhas. */
export const effectiveTotalPvp = (override: number | null | undefined, computed: number): number =>
  override != null && Number.isFinite(Number(override)) ? Number(override) : computed;

/**
 * Valor a gravar depois de editar a caixa TOTAL PVP. `undefined` = nada mudou
 * (o texto é igual ao que estava na caixa), por isso não se toca no valor guardado.
 */
export const committedTotalPvp = (text: string, shownText: string): number | undefined => {
  const v = parse(text);
  if (v == null || text.trim() === shownText.trim()) return undefined;
  return round2(v);
};

/**
 * Valor total a gravar depois de editar a caixa PVP / Pessoa. Só recalcula o
 * total quando o valor por pessoa foi mesmo alterado — sair da caixa sem mexer
 * não substitui o TOTAL PVP manual por (valor arredondado × pax).
 */
export const committedPerPaxPvp = (text: string, shownText: string, totalPax: number): number | undefined => {
  const v = parse(text);
  if (v == null || totalPax <= 0 || text.trim() === shownText.trim()) return undefined;
  return round2(v * totalPax);
};

/** Idem para a caixa Margem Média (% sobre NET). */
export const committedMarginPvp = (text: string, shownText: string, net: number): number | undefined => {
  const v = parseFloat(String(text ?? '').replace(',', '.'));
  if (!Number.isFinite(v) || net <= 0 || text.trim() === shownText.trim()) return undefined;
  return round2(net * (1 + v / 100));
};
