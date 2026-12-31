import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";
import { auditLead, leadLabel, leadUrl, liveVersion, resolveLead } from "../lead";

export default defineTool({
  name: "set_live_version",
  title: "Set LIVE version",
  description:
    "Make an existing version of a lead the LIVE one (leads.active_version), exactly like 'Tornar LIVE' in the TCC. The previous LIVE version is archived and stays readable; the lead then mirrors the trip data (dates, participants, destination, category, notes), routes, exact PDF and manual total PVP of the chosen version, and the header, Travel Planner, Costing, Proposal, Operations, Reservas YT calendar and YT CRM read it. Registered payments and payment links belong to the lead and are kept; client name, contacts, YT reference and stage are not changed. Only for a person's session: scheduled agent keys are refused, and AI proposals must be promoted by a person in the TCC.",
  inputSchema: {
    lead_id: z.string().optional().describe("Lead uuid."),
    lead_code: z.string().optional().describe("Lead code such as YT5510."),
    version: z.number().int().min(0).describe("Version number to make LIVE (e.g. 2 for V2). Must already exist."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ lead_id, lead_code, version }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    const supabase = supabaseForUser(ctx);
    const lead = await resolveLead(supabase, { lead_id, lead_code });
    const previous = liveVersion(lead);

    const { data, error } = await supabase.rpc("set_live_version", { p_lead_id: lead.id, p_version: version } as never);
    if (error) throw new ToolError(error.message);
    const changed = !!(data as any)?.changed;

    if (changed) {
      await auditLead(supabase, ctx, lead, "lead_version_set_live", { active_version: { from: previous, to: version } }, { version });
    }

    const payload = {
      lead: leadLabel(lead),
      lead_id: lead.id,
      changed,
      previous_live_version: previous,
      live_version: version,
      url: leadUrl(lead),
      note: changed
        ? `V${version} is now LIVE; V${previous} is archived and readable. Payments and payment links were kept.`
        : `V${version} was already the LIVE version — nothing changed.`,
    };
    return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], structuredContent: payload };
  },
});
