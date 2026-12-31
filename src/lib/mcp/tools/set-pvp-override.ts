import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";
import { auditLead, leadLabel, liveVersion, resolveLead } from "../lead";
import { resolveWriteVersion } from "../agent";
import { costingTotals, loadCosting, loadPvpOverride } from "../costing";
import { effectiveTotalPvp } from "../../pvpOverride";

export default defineTool({
  name: "set_pvp_override",
  title: "Set manual total PVP",
  description:
    "Set the manual total PVP (pvp_override) of one version of a lead, like typing the TOTAL PVP box in Costing. This exact amount becomes the price in force for that version (Total YT, outstanding, payment link amounts, YT CRM value) instead of the sum of the lines; it is never recalculated from a rounded per-person price. Send pvp_override = null to go back to the calculated total. Does not change any costing line, payment or payment link.",
  inputSchema: {
    lead_id: z.string().optional().describe("Lead uuid."),
    lead_code: z.string().optional().describe("Lead code such as YT5510."),
    version: z.number().int().min(0).optional().describe("Version to change (default: LIVE version)."),
    pvp_override: z.number().min(0).nullable().describe("Manual total PVP in EUR for the whole group, e.g. 25985.46. null removes the manual value."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ lead_id, lead_code, version, pvp_override }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    const supabase = supabaseForUser(ctx);
    const lead = await resolveLead(supabase, { lead_id, lead_code });
    const ver = await resolveWriteVersion(supabase, ctx, lead, version);
    const value = pvp_override == null ? null : Math.round((pvp_override + Number.EPSILON) * 100) / 100;

    const { data: row } = await supabase
      .from("lead_versions")
      .select("id")
      .eq("lead_id", lead.id)
      .eq("version", ver)
      .maybeSingle();
    const isLive = ver === liveVersion(lead);
    // Never invent a version: only the LIVE one may be missing its row (older leads).
    if (!row && !isLive) throw new ToolError(`V${ver} does not exist on this lead`);
    const previous = await loadPvpOverride(supabase, lead, ver);

    const { error } = row
      ? await supabase.from("lead_versions").update({ pvp_override: value } as never).eq("id", (row as any).id)
      : await supabase
          .from("lead_versions")
          .insert({ lead_id: lead.id, version: ver, name: `V${ver}`, general_data: {}, pvp_override: value } as never);
    if (error) throw new ToolError(error.message);
    if (isLive) {
      // `leads` mirrors the LIVE version (header, lists, YT CRM, calendar).
      const { error: lErr } = await supabase.from("leads").update({ pvp_override: value } as never).eq("id", lead.id);
      if (lErr) throw new ToolError(lErr.message);
    }

    await auditLead(supabase, ctx, lead, "pvp_override_updated", { pvp_override: { from: previous, to: value } }, { version: ver });

    const computed = costingTotals(await loadCosting(supabase, lead, ver)).pvp_eur;
    const payload = {
      lead: leadLabel(lead),
      lead_id: lead.id,
      version: ver,
      is_live_version: isLive,
      pvp_override_eur: value,
      computed_pvp_eur: computed,
      total_yt_eur: effectiveTotalPvp(value, computed),
    };
    return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], structuredContent: payload };
  },
});
