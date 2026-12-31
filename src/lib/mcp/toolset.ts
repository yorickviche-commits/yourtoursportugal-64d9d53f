import listLeadsTool from "./tools/list-leads";
import getLeadTool from "./tools/get-lead";
import listUpcomingTripsTool from "./tools/list-upcoming-trips";
import listTasksTool from "./tools/list-tasks";
import createTaskTool from "./tools/create-task";
import updateTaskTool from "./tools/update-task";
import listLeadStagesTool from "./tools/list-lead-stages";
import listRegionsTool from "./tools/list-regions";
import updateLeadStageTool from "./tools/update-lead-stage";
import assignLeadAgentsTool from "./tools/assign-lead-agents";
import updateLeadGeneralDataTool from "./tools/update-lead-general-data";
import addLeadNoteTool from "./tools/add-lead-note";
import getTravelPlanTool from "./tools/get-travel-plan";
import exportTravelPlanPdfTool from "./tools/export-travel-plan-pdf";
import listPendingApprovalsTool from "./tools/list-pending-approvals";
import getApprovalStatusTool from "./tools/get-approval-status";
import getCostingTool from "./tools/get-costing";
import setLiveVersionTool from "./tools/set-live-version";
import setPvpOverrideTool from "./tools/set-pvp-override";
import upsertCostingLinesTool from "./tools/upsert-costing-lines";
import removeCostingLineTool from "./tools/remove-costing-line";
import autofillCostingFromPlanTool from "./tools/autofill-costing-from-plan";
import getOperationsTool from "./tools/get-operations";
import updateOperationItemTool from "./tools/update-operation-item";
import updateDayOpsTool from "./tools/update-day-ops";
import updateTripBriefingTool from "./tools/update-trip-briefing";
import validateLeadTool from "./tools/validate-lead";
import generateTravelPlanTool from "./tools/generate-travel-plan";
import updateTravelPlanDayTool from "./tools/update-travel-plan-day";
import updateTravelPlanHeaderTool from "./tools/update-travel-plan-header";
import fillTravelPlanImagesTool from "./tools/fill-travel-plan-images";
import requestPaymentLinkTool from "./tools/request-payment-link";
import draftFseRequestsTool from "./tools/draft-fse-requests";
import draftClientEmailTool from "./tools/draft-client-email";
import importLeadAiTool from "./tools/import-lead-ai";
import createNethuntDealTool from "./tools/create-nethunt-deal";
import logAiSessionTool from "./tools/log-ai-session";
import listWorkbenchStateTool from "./tools/list-workbench-state";
import upsertWorkbenchThreadReadingTool from "./tools/upsert-workbench-thread-reading";
import setChecklistStatusTool from "./tools/set-checklist-status";
import addAutoLogEntryTool from "./tools/add-auto-log-entry";
import openWorkbenchAlertTool from "./tools/open-workbench-alert";
import listPaymentsTool from "./tools/list-payments";
import registerPaymentTool from "./tools/register-payment";
import proposeFinanceBatchTool from "./tools/propose-finance-batch";
import listFinanceBatchTool from "./tools/list-finance-batch";
import markFinanceItemExecutedTool from "./tools/mark-finance-item-executed";

import listDecisionsTool from "./tools/list-decisions";
import proposeDecisionTool from "./tools/propose-decision";
import listDecisionUpdatesTool from "./tools/list-decision-updates";
import touchDecisionTool from "./tools/touch-decision";
import applyHumanDecisionTool from "./tools/apply-human-decision";

export const INSTRUCTIONS =
  "Operations tools for Your Tours Portugal (TCC). Read the pipeline with `list_leads` / `get_lead`, the programme with `get_travel_plan`, departures with `list_upcoming_trips`, and follow-up with `list_tasks` / `create_task` / `update_task`. Prepare sales files with `update_lead_stage` (stages from `list_lead_stages`), `assign_lead_agents`, `update_lead_general_data`, `add_lead_note` and `export_travel_plan_pdf`. Leads accept the everyday code format such as YT5130. Every write is logged in the lead history as 'AI agent (MCP)' and mirrored to NetHunt when the lead is linked. These tools never send emails, never create payment links and never delete leads or versions. Client emails, supplier emails and payment links are only proposed into the 'Aprovações AI' queue (list_pending_approvals / get_approval_status); a person approves before anything is executed. Create leads with `import_lead_ai`, check them with `validate_lead`, build the programme with `generate_travel_plan` and the update_travel_plan_* tools, and the budget with the costing tools; `set_pvp_override` sets the manual total PVP of a version (the price in force everywhere) and `set_live_version` makes an existing version the LIVE one (a person's session only — never agent keys; payments and payment links stay with the lead). Scheduled agents (Grok Worker, Claude Supervisor) connect to /functions/v1/mcp-agent with a personal `ytp_agent_` key: each key only runs its allowed tools within a daily limit, every write is stamped with the agent label and model, and agents work in proposal mode — generate_travel_plan and the travel plan / costing edits land on a non-LIVE 'Proposta AI' version that a person promotes with 'Tornar LIVE'; YT Cockpit tools (list_workbench_state, upsert_workbench_thread_reading, set_checklist_status, add_auto_log_entry, open_workbench_alert) only record readings, automatic checklist values, logs and alerts; Finance tools (list_payments, register_payment, propose_finance_batch, list_finance_batch, mark_finance_item_executed) record payments and propose the daily batch for human validation in YT Cockpit → Finanças; only approved items can be marked executed; agents can never approve queue or finance items, move a lead to OPERATIONS or create payment links.\n\nDecision queue ('Precisa de ti' in YT Cockpit): one card per lead + kind + reason indexes everything waiting for a human.\n- `list_decisions` reads cards (default open) with why, what is prepared, last check, age and the human-only flag.\n- `propose_decision` creates or updates a card; emails/payment links also enter the approval queue; cards Yorick rejected in the last 30 days are not recreated; always send prepared.planned_actions [{step, target, when, irreversible}] so the human sees exactly what validating does.\n- `touch_decision` records a re-check or proposes a close, which stays a candidate until a human closes it.\n- `list_decision_updates` returns what humans approved, rejected, edited, snoozed, and what executed or failed — learn from it.\n- `apply_human_decision` relays Yorick's literal chat words (human_quote) for fse_email, alert and task only; Orquestrador key or claude.ai session only.\n- Client emails, payment links and finance items are approved only by a human in the Cockpit — never via chat or agents.\n- open_workbench_alert and propose_finance_batch also create queue cards automatically.";

export const ALL_TOOLS = [
    listLeadsTool,
    getLeadTool,
    listLeadStagesTool,
    listRegionsTool,
    updateLeadStageTool,
    assignLeadAgentsTool,
    updateLeadGeneralDataTool,
    addLeadNoteTool,
    getTravelPlanTool,
    exportTravelPlanPdfTool,
    listUpcomingTripsTool,
    listTasksTool,
    createTaskTool,
    updateTaskTool,
    listPendingApprovalsTool,
    getApprovalStatusTool,
    getCostingTool,
    setPvpOverrideTool,
    setLiveVersionTool,
    upsertCostingLinesTool,
    removeCostingLineTool,
    autofillCostingFromPlanTool,
    getOperationsTool,
    updateOperationItemTool,
    updateDayOpsTool,
    updateTripBriefingTool,
    validateLeadTool,
    generateTravelPlanTool,
    updateTravelPlanDayTool,
    updateTravelPlanHeaderTool,
    fillTravelPlanImagesTool,
    requestPaymentLinkTool,
    draftFseRequestsTool,
    draftClientEmailTool,
    importLeadAiTool,
    createNethuntDealTool,
    logAiSessionTool,
    listWorkbenchStateTool,
    upsertWorkbenchThreadReadingTool,
    setChecklistStatusTool,
    addAutoLogEntryTool,
    openWorkbenchAlertTool,
    listPaymentsTool,
    registerPaymentTool,
    proposeFinanceBatchTool,
    listFinanceBatchTool,
    markFinanceItemExecutedTool,
    listDecisionsTool,
    proposeDecisionTool,
    listDecisionUpdatesTool,
    touchDecisionTool,
    applyHumanDecisionTool,
];
