/**
 * Reversible on/off switches stored in system_settings (category "operations").
 * A missing row or a failed read always means OFF.
 */
export const SWITCHES = { aiApprovals: "ai_approvals_enabled", ceoApproval: "ceo_approval_enabled" } as const;
export type SwitchKey = (typeof SWITCHES)[keyof typeof SWITCHES];

export const AI_APPROVALS_OFF_MESSAGE =
  "Aprovações AI desativadas. Nada foi enviado nem criado. Prepara o email como rascunho no Gmail; o link de pagamento cria-se na lead, separador Custos.";

export const switchValueOn = (value: unknown) => value === true || value === "true";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadSwitch(db: { from: (table: string) => any }, key: SwitchKey): Promise<boolean> {
  try {
    const { data, error } = await db.from("system_settings").select("value").eq("category", "operations").eq("key", key).maybeSingle();
    return !error && switchValueOn(data?.value);
  } catch {
    return false;
  }
}
