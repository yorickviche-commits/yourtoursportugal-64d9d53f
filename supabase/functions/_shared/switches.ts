// Reversible switches in system_settings (category "operations"). Missing row or failed read = OFF.
export type SwitchKey = "ai_approvals_enabled" | "ceo_approval_enabled";
export const AI_APPROVALS_OFF = "Aprovações AI desativadas por agora. Nada foi enviado nem criado.";
// deno-lint-ignore no-explicit-any
export async function switchOn(sb: { from: (table: string) => any }, key: SwitchKey): Promise<boolean> {
  try {
    const { data, error } = await sb.from("system_settings").select("value").eq("category", "operations").eq("key", key).maybeSingle();
    return !error && (data?.value === true || data?.value === "true");
  } catch {
    return false;
  }
}
