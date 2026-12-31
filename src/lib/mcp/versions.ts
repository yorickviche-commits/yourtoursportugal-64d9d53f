import { ToolError } from "@lovable.dev/mcp-js";
import type { SupabaseClient } from "@supabase/supabase-js";
// Mirrors buildProposalToken (proposalVersion); kept local so the edge bundle
// never pulls the browser client.
import { buildProposalSlug } from "../proposalSlug";
const buildProposalToken = (leadCode: string, version: number, client?: string | null) =>
  buildProposalSlug({ leadCode, version, client });
import type { LeadRow } from "./lead";

/**
 * Server-side mirror of useCreateLeadVersion: version N+1 is a full copy of the
 * source version (general data, planner, costing, travel plan, proposal with a
 * fresh public token) and becomes the LIVE version. One atomic database call
 * (`create_lead_version`): all or nothing, and rows already stored under the
 * new version number are replaced instead of raising a duplicate key.
 */
export async function createLeadVersion(
  supabase: SupabaseClient,
  lead: LeadRow,
  fromVersion: number,
  opts?: { agent?: { id: string; agent_label: string; model: string | null } },
): Promise<number> {
  const agent = opts?.agent;
  const { data: versions } = await supabase.from("lead_versions").select("version").eq("lead_id", lead.id);
  const next = ((versions ?? []) as any[]).reduce((m, r) => Math.max(m, Number(r.version)), fromVersion) + 1;
  const { data, error } = await supabase.rpc("create_lead_version", {
    p_lead_id: lead.id,
    p_from_version: fromVersion,
    p_public_token: buildProposalToken((lead as any).yt_id || lead.lead_code || "ytp", next, (lead as any).client_name),
    // AI proposals never become LIVE — a human promotes them in the TCC.
    p_ai: agent
      ? { proposed_by_label: `${agent.agent_label}${agent.model ? ` · ${agent.model}` : ""}`, proposed_by_key_id: agent.id }
      : null,
  } as never);
  if (error) throw new ToolError(error.message);
  return Number(data);
}
