// API for the YT CRM Google Workspace Add-on (Gmail + Calendar card). Auth = Google ID token.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createRemoteJWKSet, jwtVerify, decodeJwt } from 'npm:jose@5';
import { z } from 'npm:zod@3';
import { extractRefs, parseAddress, parseAddressList, isInternalEmail } from '../_shared/lead-matcher.ts';
import { gmailGet, gmailBatch, META_QS, MAILBOX_KEY_RE, gmailThreadUrl } from '../_shared/gmail.ts';
import { toMeta } from '../_shared/email-link.ts';

import { extractWithFailover } from '../_shared/lead-extract.ts';
import { addLocalComment, createLocalTask, setLocalTaskCompleted } from '../_shared/crm-local.ts';
import { ITEMS, addonChecklist } from '../_shared/workbenchChecklist.ts';
import { workbenchSide, withDerivedDates } from '../_shared/workbenchScope.ts';
import { gateway } from '../_shared/workbench.ts';
import { SetChecklist, CompleteTask, ListEvents, UpdateLead, eventWindow } from './contracts.ts';
import { background, emailParty, supplierMap, excerpt, eventDetails, hydrateEvents } from './details.ts';
import { refreshLeadLabels } from '../_shared/gmail-labels.ts';

const APP = 'https://yourtoursportugal.lovable.app';
const JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const ADDON_DEFAULT_CLIENT_IDS = ['617787491812-4lejul0bucsu4ulet7r5nc1tb8esslhu.apps.googleusercontent.com'];
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const fail = (error: string, s = 200) => json({ ok: false, error }, s);

const STAGES = [
  ['SALES - New Lead', 'SALES · New Lead', 'sales', 'new'],
  ['SALES - - Budgeting & Fine-Tuning', 'SALES · Budgeting & Fine-Tuning', 'sales', 'proposal_sent'],
  ['SALES - Final Negotiation & Ready to Book', 'SALES · Final Negotiation & Ready to Book', 'sales', 'negotiation'],
  ['SALES - Archive', 'SALES · Archive', 'sales', 'lost'],
  ['OPERATIONS - Deposit/Payment Received', 'OPERATIONS · Deposit/Payment Received', 'ops', 'won'],
  ['OPERATIONS - Suppliers Bookings & Confirmations', 'OPERATIONS · Suppliers Bookings & Confirmations', 'ops', 'won'],
  ['OPERATIONS - Technical Briefing (Internal & Suppliers Final Validations)', 'OPERATIONS · Technical Briefing', 'ops', 'won'],
  ['OPERATIONS - Trip Ready / In Execution', 'OPERATIONS · Trip Ready / In Execution', 'ops', 'won'],
  ['OPERATIONS - Post-Trip Loop / Feedback', 'OPERATIONS · Post-Trip Loop / Feedback', 'ops', 'won'],
  ['OPERATIONS - Deferred / Postponed Trip', 'OPERATIONS · Deferred / Postponed Trip', 'ops', 'won'],
  ['OPERATIONS - Archive', 'OPERATIONS · Archive', 'ops', 'lost'],
] as const;
const stageOf = (code: string | null, status?: string | null) => STAGES.find((s) => s[0] === code) ?? (status === 'won' ? STAGES[4] : null);

type Actor = { email: string; label: string; userId: string | null };
const db = () => {
  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('Configuração indisponível');
  return createClient(url, key, { auth: { persistSession: false } });
};
const actors = new Map<string, { actor: Actor; expires: number }>();

async function authenticate(req: Request, sb: any): Promise<Actor | Response> {
  const h = req.headers.get('Authorization') || '';
  if (!h.startsWith('Bearer ')) return fail('Token Google em falta', 401);
  const token = h.slice(7);
  let aud = '';
  try { const d = decodeJwt(token); aud = Array.isArray(d.aud) ? d.aud[0] : String(d.aud || ''); } catch { return fail('Token Google inválido', 401); }
  const allowed = [...new Set([...(Deno.env.get('ADDON_GOOGLE_CLIENT_IDS') || '').split(',').map((x) => x.trim()).filter(Boolean), ...ADDON_DEFAULT_CLIENT_IDS])];
  if (!allowed.includes(aud)) return fail(`Add-on ainda não autorizado. Configurar ADDON_GOOGLE_CLIENT_IDS com: ${aud}`, 403);
  let p: any;
  try { ({ payload: p } = await jwtVerify(token, JWKS, { issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: allowed })); }
  catch { return fail('Token Google inválido ou expirado', 401); }
  if (!p.email_verified || p.hd !== 'yourtours.pt') return fail('Conta não autorizada (só @yourtours.pt)', 403);
  const email = String(p.email).toLowerCase();
  const cached = actors.get(email);
  if (cached && cached.expires > Date.now()) return cached.actor;
  const [prof, roles, shared] = await Promise.all([
    sb.from('profiles').select('id,full_name').ilike('email', email).maybeSingle(),
    sb.from('user_roles').select('user_id,role'),
    sb.from('workbench_settings').select('value').eq('key', 'addon_shared_mailboxes').maybeSingle(),
  ]);
  if (prof.error || roles.error || shared.error) return fail('Não foi possível verificar acesso ao TCC', 503);
  let actor: Actor | null = null;
  if (prof.data?.id && roles.data?.some((r: any) => r.user_id === prof.data.id)) actor = { email, userId: prof.data.id, label: `Add-on Gmail (${email})` };
  else if (((shared.data?.value as string[]) || []).map(x => x.toLowerCase()).includes(email)) actor = { email, userId: null, label: `Add-on Gmail (Caixa ${email})` };
  if (actor) { actors.set(email, { actor, expires: Date.now() + 5 * 60000 }); return actor; }
  return fail('Utilizador sem acesso ao TCC', 403);
}

// ---------- LeadCard ----------
const LEAD_COLS = 'id,yt_id,client_name,email,phone,nethunt_stage,status,trip_start,trip_finish,travel_dates,travel_end_date,pax,pax_children,destination,pvp_override,estimated_value,active_version,client_type,source,booking_origin,assigned_agents,language,updated_at,nethunt_record_id';
const iso = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

export async function timeline(sb: any, leadId: string, before?: string, lead?: any, writeCache = true, fresh = true) {
  const lim = 25, b = before || '9999-12-31';
  const [em, ev, cl, nt, nn, tk, st, lr, map] = await Promise.all([
    sb.from('email_links').select('mailbox,gmail_thread_id,direction,from_email,from_name,to_emails,subject,snippet,body_excerpt,sent_at').eq('lead_id', leadId).eq('unlinked', false).lt('sent_at', b).order('sent_at', { ascending: false }).limit(lim),
    sb.from('calendar_events').select('id,google_event_id,day_date,title,start_at,end_at,location,description,html_link,details_synced_at').eq('lead_id', leadId).lt('day_date', b).order('day_date', { ascending: false }).limit(lim),
    sb.from('calendar_event_links').select('id,calendar_id,title,start_at,end_at,location,description,html_link,event_id').eq('lead_id', leadId).eq('unlinked', false).lt('start_at', b).order('start_at', { ascending: false }).limit(lim),
    sb.from('nethunt_timeline').select('event_time,snippet,creator_name').eq('lead_id', leadId).eq('event_type', 'comment').lt('event_time', b).order('event_time', { ascending: false }).limit(lim),
    sb.from('item_notes').select('created_at,note_text').eq('entity_type', 'lead').eq('entity_key', leadId).lt('created_at', b).order('created_at', { ascending: false }).limit(lim),
    sb.from('tasks').select('title,due_date,created_at,completed').eq('lead_id', leadId).lt('created_at', b).order('created_at', { ascending: false }).limit(lim),
    sb.from('lead_stage_history').select('stage_label,stage_code,entered_at,source').eq('lead_id', leadId).lt('entered_at', b).order('entered_at', { ascending: false }).limit(lim),
    lead ? { data: lead } : sb.from('leads').select('email,client_name').eq('id', leadId).maybeSingle(),
    supplierMap(sb),
  ]);
  const items: any[] = [];
  for (const e of em.data || []) items.push({ type: 'email', at: e.sent_at, title: e.subject || '(sem assunto)', subtitle: `${e.mailbox} · ${e.direction === 'out' ? (e.to_emails || []).join(', ') : e.from_name || e.from_email} · ${(e.snippet || '').slice(0, 120)}`, direction: e.direction, mailbox: e.mailbox, url: gmailThreadUrl(e.mailbox, e.gmail_thread_id), ...emailParty(e, lr.data || {}, map), from_email: e.from_email, from_name: e.from_name, to_emails: e.to_emails || [], body: excerpt(e.body_excerpt || e.snippet) });
  for (const e of ev.data || []) items.push({ type: 'event', at: e.start_at || `${e.day_date}T09:00:00Z`, title: e.title || 'Evento Reservas YT', subtitle: e.day_date, direction: null, mailbox: null, url: e.html_link, _row: e, _table: 'calendar_events' });
  for (const e of cl.data || []) items.push({ type: 'event', at: e.start_at, title: e.title || 'Evento', subtitle: 'Evento ligado', direction: null, mailbox: null, url: e.html_link, _row: e, _table: 'calendar_event_links' });
  for (const n of nt.data || []) items.push({ type: 'note', at: n.event_time, title: (n.snippet || '').slice(0, 140), subtitle: n.creator_name || 'Nota', direction: null, mailbox: null, url: null });
  for (const n of nn.data || []) items.push({ type: 'note', at: n.created_at, title: (n.note_text || '').slice(0, 140), subtitle: 'Nota TCC', direction: null, mailbox: null, url: null });
  for (const t of tk.data || []) items.push({ type: 'task', at: t.created_at, title: t.title, subtitle: `${t.completed ? 'Concluída' : 'Aberta'}${t.due_date ? ` · ${t.due_date}` : ''}`, direction: null, mailbox: null, url: null });
  for (const s of st.data || []) items.push({ type: 'stage', at: s.entered_at, title: s.stage_label || s.stage_code, subtitle: s.source || '', direction: null, mailbox: null, url: null });
  const page = items.filter((x) => x.at).sort((a, c) => String(c.at).localeCompare(String(a.at))).slice(0, lim);
  return page.some(x => x.type === 'event') ? hydrateEvents(sb, page, writeCache, fresh) : page;
}

export async function leadCard(sb: any, leadId: string, linkSource: string | null = null, writeCache = true, fresh = true) {
  const r = await sb.from('leads').select(LEAD_COLS).eq('id', leadId).maybeSingle();
  if (!r.data) return null;
  const l = r.data;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date());
  const [cost, paid, agents, task, tl, checks, lp, calNext, calLast, calLink] = await Promise.all([
    sb.from('lead_costing_data').select('items').eq('lead_id', leadId).eq('version', l.active_version ?? 0),
    sb.from('payments_ledger').select('amount_gross,payment_type,status').eq('lead_id', leadId),
    (l.assigned_agents || []).length ? sb.from('profiles').select('full_name,email').in('id', l.assigned_agents) : { data: [] },
    sb.from('tasks').select('id,title,due_date').eq('lead_id', leadId).eq('completed', false).neq('status', 'done').order('due_date', { ascending: true, nullsFirst: false }).order('created_at', { ascending: true }).limit(10),
    timeline(sb, leadId, undefined, l, writeCache, fresh),
    sb.from('workbench_checklist').select('item_key,status,source,note').eq('lead_id', leadId),
    sb.from('lead_payments').select('id,kind,amount,paid_at,method,method_other,reference,notes').eq('lead_id', leadId).order('paid_at', { ascending: false }),
    sb.from('calendar_events').select('html_link').eq('lead_id', leadId).gte('day_date', today).not('html_link', 'is', null).order('day_date', { ascending: true }).limit(1),
    sb.from('calendar_events').select('html_link').eq('lead_id', leadId).not('html_link', 'is', null).order('day_date', { ascending: false }).limit(1),
    sb.from('calendar_event_links').select('html_link').eq('lead_id', leadId).eq('unlinked', false).not('html_link', 'is', null).order('created_at', { ascending: false }).limit(1),
  ]);
  if (checks.error) throw checks.error;
  if (task.error) throw task.error;
  let pvp = 0;
  for (const row of cost.data || []) for (const it of (Array.isArray(row.items) ? row.items : [])) if (it?.status !== 'eliminar' && it?.status !== 'opcionais') pvp += Number(it?.pvpTotal) || 0;
  const value = l.pvp_override != null ? Number(l.pvp_override) : pvp > 0 ? Math.round(pvp * 100) / 100 : l.estimated_value != null ? Number(l.estimated_value) : null;
  const lpRows = lp.data || [];
  const paidAmount = lpRows.length ? lpRows.reduce((s: number, p: any) => s + (p.kind === 'refund' ? -1 : p.kind === 'payment' ? 1 : 0) * Number(p.amount || 0), 0) : (paid.data || []).filter((p: any) => !['requested', 'exception'].includes(p.status)).reduce((s: number, p: any) => s + (p.payment_type === 'refund' ? -1 : 1) * Number(p.amount_gross || 0), 0);
  const stage = stageOf(l.nethunt_stage, l.status);
  const program = l.client_name || '';
  const client = program.replace(/^YT\s*-?\s*\d+\s*-\s*/i, '').split(/\s+[-|]\s+/)[0] || program;
  const lastAt = [l.updated_at, ...tl.map((x: any) => x.at)].filter(Boolean).sort().pop();
  return {
    id: l.id, yt_id: l.yt_id, client_name: client, program_name: program,
    phone: l.phone ?? null, email: l.email ?? null, pax_adults: l.pax ?? null, pax_children: l.pax_children ?? null,
    trip_start: l.trip_start ?? null, trip_finish: l.trip_finish ?? null, pvp_override: l.pvp_override ?? null,
    checklist: addonChecklist(workbenchSide(l), checks.data || [], task.data || []), open_tasks: task.data || [],
    stage_key: stage?.[0] ?? l.nethunt_stage ?? null, stage_label: stage?.[1] ?? l.nethunt_stage ?? null, side: stage?.[2] ?? 'sales',
    start_date: iso(l.trip_start) ?? iso(l.travel_dates), end_date: iso(l.trip_finish) ?? iso(l.travel_end_date),
    pax: (Number(l.pax) || 0) + (Number(l.pax_children) || 0) || null, destination: l.destination || null,
    value_pvp: value, currency: 'EUR', paid_amount: Math.round(paidAmount * 100) / 100,
    payments: lpRows.slice(0, 10).map((p: any) => ({ kind: p.kind, amount: Number(p.amount), paid_at: p.paid_at, method: p.method, method_other: p.method_other ?? null, reference: p.reference ?? null })),
    calendar_url: calNext.data?.[0]?.html_link || calLast.data?.[0]?.html_link || calLink.data?.[0]?.html_link || null,
    b2x: l.client_type === 'B2B' ? 'B2B' : l.client_type === 'B2C' ? 'B2C' : null,
    origin: l.booking_origin || l.source || null, agents: (agents.data || []).map((a: any) => a.full_name || a.email),
    language: l.language || null, next_task: task.data?.[0] ? { title: task.data[0].title, due_date: task.data[0].due_date } : null,
    last_activity_at: lastAt || null, link_source: linkSource,
    tcc_url: `${APP}/leads/${l.id}`, timeline_url: `${APP}/leads/${l.id}`, cockpit_url: `${APP}/cockpit?lead=${l.id}`, timeline: tl,
  };
}
// Candidate/search rows retain legacy keys but defer expensive detail data to `lead`.
function lightCard(l: any) {
  const stage = stageOf(l.nethunt_stage, l.status), program = l.client_name || '';
  return {
    id: l.id, yt_id: l.yt_id, client_name: program.replace(/^YT\s*-?\s*\d+\s*-\s*/i, '').split(/\s+[-|]\s+/)[0] || program, program_name: program,
    phone: l.phone ?? null, email: l.email ?? null, pax_adults: l.pax ?? null, pax_children: l.pax_children ?? null,
    trip_start: l.trip_start ?? null, trip_finish: l.trip_finish ?? null, pvp_override: l.pvp_override ?? null,
    checklist: null, open_tasks: [], stage_key: stage?.[0] ?? l.nethunt_stage ?? null, stage_label: stage?.[1] ?? l.nethunt_stage ?? null, side: stage?.[2] ?? 'sales',
    start_date: iso(l.trip_start) ?? iso(l.travel_dates), end_date: iso(l.trip_finish) ?? iso(l.travel_end_date),
    pax: (Number(l.pax) || 0) + (Number(l.pax_children) || 0) || null, destination: l.destination || null,
    value_pvp: l.pvp_override ?? l.estimated_value ?? null, currency: 'EUR', paid_amount: null, calendar_url: null,
    b2x: ['B2B','B2C'].includes(l.client_type) ? l.client_type : null, origin: l.booking_origin || l.source || null,
    agents: [], language: l.language || null, next_task: null, last_activity_at: l.updated_at || null, link_source: null,
    tcc_url: `${APP}/leads/${l.id}`, timeline_url: `${APP}/leads/${l.id}`, cockpit_url: `${APP}/cockpit?lead=${l.id}`, timeline: [], lightweight: true,
  };
}
const cards = async (sb: any, ids: string[]) => {
  if (!ids.length) return [];
  const r = await sb.from('leads').select(LEAD_COLS).in('id', [...new Set(ids)].slice(0, 10));
  if (r.error) throw r.error;
  return (r.data || []).map(lightCard);
};
export async function directCandidates(sb: any, text: string, emails: string[] = [], blocked: string | null = null, allowEmail = true) {
  const refs = extractRefs(text);
  // Bókun stores both documented hyphenated and normalized confirmation codes.
  const codes = [...new Set([...refs, ...(text.match(/\b[A-Z]{2,5}-\d{5,}\b/g) || [])])];
  const ext = [...new Set(emails.map(e => e.trim().toLowerCase()).filter(e => e && !isInternalEmail(e)))];
  const [yt, bokun, mail] = await Promise.all([
    refs.length ? sb.from('leads').select('id').in('yt_id', refs).limit(10) : { data: [] },
    codes.length ? sb.from('leads').select('id').in('bokun_confirmation_code', codes).limit(10) : { data: [] },
    allowEmail && ext.length ? sb.from('leads').select('id').or(ext.map(e => `email.ilike.${e.replace(/[%,()]/g, '')}`).join(',')).limit(10) : { data: [] },
  ]);
  for (const r of [yt,bokun,mail]) if (r.error) throw r.error;
  const refIds = [...new Set([...yt.data || [], ...bokun.data || []].map((r: any) => r.id))].filter(id => id !== blocked);
  const ids = [...refIds, ...(mail.data || []).map((r: any) => r.id)].filter(id => id !== blocked);
  if (!ids.length && allowEmail) {
    const dom = ext.map(e => e.split('@')[1]).find(d => d && !/^(gmail|hotmail|outlook|yahoo|icloud|live|me|aol|msn)\./i.test(d));
    if (dom && /^[a-z0-9.-]+$/.test(dom)) {
      const r = await sb.from('leads').select('id').ilike('email', `%@${dom}`).limit(10);
      if (r.error) throw r.error;
      ids.push(...(r.data || []).map((l: any) => l.id).filter((id: string) => id !== blocked));
    }
  }
  return { refIds, ids: [...new Set(ids)].slice(0, 10) };
}

// ---------- email helpers ----------
const EmailData = z.object({
  mailbox: z.string().email(), gmail_message_id: z.string().min(1), gmail_thread_id: z.string().optional().nullable(),
  rfc822_message_id: z.string().optional().nullable(), subject: z.string().optional().default(''), from: z.string().optional().default(''),
  to: z.string().optional().default(''), cc: z.string().optional().default(''), date: z.string().optional().nullable(), body_excerpt: z.string().optional().default(''),
});
type EmailIn = z.infer<typeof EmailData>;
function emailRow(d: EmailIn) {
  const mailbox = d.mailbox.toLowerCase(), from = parseAddress(d.from);
  const dt = d.date ? new Date(d.date) : null;
  return {
    mailbox, gmail_message_id: d.gmail_message_id, gmail_thread_id: d.gmail_thread_id || null, rfc822_message_id: d.rfc822_message_id || null,
    direction: from.email === mailbox || isInternalEmail(from.email) ? 'out' : 'in', from_email: from.email, from_name: from.name,
    to_emails: [...parseAddressList(d.to), ...parseAddressList(d.cc)], subject: d.subject, snippet: (d.body_excerpt || '').slice(0, 300),
    body_excerpt: (d.body_excerpt || '').slice(0, 4000) || null, sent_at: dt && !isNaN(+dt) ? dt.toISOString() : new Date().toISOString(),
  };
}
async function existingLink(sb: any, d: EmailIn) {
  const mb = d.mailbox.toLowerCase();
  const own = await sb.from('email_links').select('lead_id,link_source,unlinked,gmail_message_id,mailbox').eq('mailbox', mb).eq('gmail_message_id', d.gmail_message_id).maybeSingle();
  if (own.data) return own.data;
  if (d.rfc822_message_id) { const r = await sb.from('email_links').select('lead_id,link_source,unlinked').eq('rfc822_message_id', d.rfc822_message_id).eq('unlinked', false).limit(1); if (r.data?.[0]) return { ...r.data[0], link_source: 'thread' }; }
  if (d.gmail_thread_id) { const r = await sb.from('email_links').select('lead_id,link_source,unlinked').eq('mailbox', mb).eq('gmail_thread_id', d.gmail_thread_id).eq('unlinked', false).limit(1); if (r.data?.[0]) return { ...r.data[0], link_source: 'thread' }; }
  return null;
}
async function mailboxKey(sb: any, mailbox: string) {
  const r = await sb.from('mailbox_sync_state').select('secret_name').eq('mailbox', mailbox).maybeSingle();
  const k = r.data?.secret_name; return k && MAILBOX_KEY_RE.test(k) && Deno.env.get(k) ? k : null;
}
export async function linkCurrent(sb: any, d: EmailIn, leadId: string, source: string, actor: Actor, restOfThread = false, labels = true) {
  const row = { ...emailRow(d), lead_id: leadId, link_source: source, linked_by: actor.label, unlinked: false };
  // ignoreDuplicates preserves explicit manual unlinking if another request races us.
  const u = await sb.from('email_links').upsert(row, { onConflict: 'mailbox,gmail_message_id', ignoreDuplicates: source !== 'manual' });
  if (u.error) throw u.error;
  if (source === 'manual' && d.gmail_thread_id) {
    const r = await sb.from('email_links').update({ lead_id: leadId, unlinked: false, link_source: 'manual', linked_by: actor.label }).eq('mailbox', row.mailbox).eq('gmail_thread_id', d.gmail_thread_id);
    if (r.error) throw r.error;
  }
  background((async () => {
    if (restOfThread && d.gmail_thread_id) {
      const key = await mailboxKey(sb, row.mailbox);
      if (key) {
        const t = await gmailGet(key, `/threads/${d.gmail_thread_id}?format=minimal`);
        if (t.status !== 200) throw new Error(`Gmail thread [${t.status}]`);
        const ids = (t.body?.messages || []).map((m: any) => m.id).filter((id: string) => id !== d.gmail_message_id);
        if (ids.length) {
          const res = await gmailBatch(key, ids.map((id: string) => `/messages/${id}${META_QS}`));
          const rows = res.filter(x => x.status === 200).map(x => { const { refs_header: _r, ...m } = toMeta(row.mailbox, x.body); return { ...m, lead_id: leadId, link_source: 'thread', linked_by: actor.label }; });
          if (rows.length) { const r = await sb.from('email_links').upsert(rows, { onConflict: 'mailbox,gmail_message_id', ignoreDuplicates: true }); if (r.error) throw r.error; }
          for (const r of res) if (r.status !== 200) console.error('crm-addon thread message', r.status);
        }
      }
    }
  })().finally(async () => {
    await audit(sb, actor, leadId, 'email_linked', { mailbox: row.mailbox, subject: row.subject, source });
    // On automatic context opens DB triggers enqueue labels; no Gmail API calls.
    if (labels) await refreshLeadLabels(sb, leadId);
  }));
}
const linkThread = (sb: any, d: EmailIn, leadId: string, source: string, actor: Actor) => linkCurrent(sb, d, leadId, source, actor, source === 'manual');
async function audit(sb: any, actor: Actor, leadId: string, action: string, details: Record<string, unknown>) {
  await sb.from('activity_logs').insert({ action_type: action, entity_type: 'lead', entity_id: leadId, user_id: actor.userId, details: { actor: actor.label, actor_email: actor.email, ...details } });
}

// ---------- actions ----------
export async function emailContext(sb: any, d: EmailIn, actor: Actor, writeCache = true) {
  const [ex, supplier] = await Promise.all([existingLink(sb, d), supplierOf(sb, d)]);
  if (ex && !ex.unlinked) {
    if (ex.gmail_message_id !== d.gmail_message_id || ex.mailbox !== d.mailbox.toLowerCase()) await linkCurrent(sb, d, ex.lead_id, 'thread', actor, false, false);
    return { ok: true, linked: await leadCard(sb, ex.lead_id, ex.link_source, writeCache), candidates: [], supplier };
  }
  const row = emailRow(d);
  const matched = await directCandidates(sb, `${d.subject} ${d.body_excerpt}`, [row.from_email, ...row.to_emails], ex?.unlinked ? ex.lead_id : null, !supplier);
  if (matched.refIds.length === 1 && !ex?.unlinked) {
    const id = matched.refIds[0];
    await linkCurrent(sb, d, id, 'auto_ref', actor, false, false);
    return { ok: true, linked: await leadCard(sb, id, 'auto_ref', writeCache), candidates: [], supplier };
  }
  return { ok: true, linked: null, candidates: await cards(sb, matched.ids), supplier };
}
async function supplierOf(sb: any, d: EmailIn) {
  const map = await supplierMap(sb), row = emailRow(d);
  return map.get(row.direction === 'out' ? row.to_emails[0] : row.from_email) || null;
}
const normEvent = (id: string) => id.replace(/_\d{8}(T\d{6}Z?)?$/, '');

export async function handle(sb: any, action: string, data: any, actor: Actor) {
  switch (action) {
    case 'lead': {
      const d=z.object({lead_id:z.string().uuid()}).parse(data);
      return {ok:true,linked:await leadCard(sb,d.lead_id)};
    }
    case 'set_checklist': {
      const d = SetChecklist.parse(data);
      const lead = await sb.from('leads').select('id,nethunt_stage,status').eq('id', d.lead_id).maybeSingle();
      if (lead.error) throw lead.error;
      if (!lead.data) return { ok: false, error: 'File não encontrada' };
      const item = ITEMS[workbenchSide(lead.data)].find(([key]) => key === d.item_key);
      if (!item) return { ok: false, error: 'Item não pertence à checklist desta file' };
      const r = await sb.from('workbench_checklist').upsert({ lead_id:d.lead_id,item_key:d.item_key,label:item[1],status:d.status,source:'manual',updated_by:actor.userId,updated_at:new Date().toISOString(),...(d.note !== undefined ? {note:d.note} : {}) }, {onConflict:'lead_id,item_key'});
      if (r.error) throw r.error;
      await audit(sb,actor,d.lead_id,'checklist_updated',{item_key:d.item_key,status:d.status,source:'manual',note:d.note});
      return {ok:true,linked:await leadCard(sb,d.lead_id,null,true,false)};
    }
    case 'complete_task': {
      const d = CompleteTask.parse(data);
      const task = await sb.from('tasks').select('id,lead_id,title').eq('id',d.task_id).maybeSingle();
      if (task.error) throw task.error;
      if (!task.data?.lead_id) return {ok:false,error:'Tarefa ligada a uma file não encontrada'};
      await setLocalTaskCompleted(sb, actor, d.task_id, true);
      return {ok:true,linked:await leadCard(sb,task.data.lead_id,null,true,false)};
    }
    case 'list_events': {
      const d = ListEvents.parse(data);
      const lead = await sb.from('leads').select('id,trip_start,trip_finish,travel_dates,travel_end_date').eq('id',d.lead_id).maybeSingle();
      if (lead.error) throw lead.error;
      if (!lead.data) return {ok:false,error:'File não encontrada'};
      const cfg = await sb.from('integration_settings').select('config').eq('name','google_calendar').maybeSingle();
      if (cfg.error) throw cfg.error;
      const calId = cfg.data?.config?.calendar_id || 'primary';
      const window = eventWindow(withDerivedDates(lead.data),d.q);
      const events = (await Promise.all([...new Set([calId,'primary'])].map(async calendar_id=>{
        const base = `/calendar/v3/calendars/${encodeURIComponent(calendar_id)}`;
        const meta = await (await gateway('google_calendar','GOOGLE_CALENDAR_API_KEY',base)).json();
        const qs = new URLSearchParams({singleEvents:'true',orderBy:'startTime',maxResults:'20',timeMin:window.from,timeMax:window.to,...(d.q?{q:d.q}:{})});
        const res = await (await gateway('google_calendar','GOOGLE_CALENDAR_API_KEY',`${base}/events?${qs}`)).json();
        return (res.items||[]).filter((e:any)=>e.status!=='cancelled').map((e:any)=>({calendar_id,calendar_alias:meta.id||calendar_id,calendar_name:meta.summary||calendar_id,event_id:e.id,title:e.summary||'',start:e.start?.dateTime||e.start?.date||null,end:e.end?.dateTime||e.end?.date||null,location:e.location||'',description:eventDetails(e).description,url:e.htmlLink||null}));
      }))).flat().sort((a,b)=>String(a.start).localeCompare(String(b.start))).slice(0,20);
      const ids = [...new Set(events.flatMap(e=>[e.event_id,normEvent(e.event_id)]))];
      if (!ids.length) return {ok:true,events:[]};
      const [own,links] = await Promise.all([
        sb.from('calendar_events').select('google_event_id,lead_id').in('google_event_id',ids),
        sb.from('calendar_event_links').select('calendar_id,event_id,lead_id').eq('unlinked',false).in('event_id',ids),
      ]);
      if (own.error) throw own.error;
      if (links.error) throw links.error;
      const leadIds = [...new Set([...own.data||[],...links.data||[]].map((r:any)=>r.lead_id))];
      const refs = leadIds.length ? await sb.from('leads').select('id,yt_id').in('id',leadIds) : {data:[]};
      if (refs.error) throw refs.error;
      return {ok:true,events:events.map(e=>{
        const matches = [...(e.calendar_id===calId ? (own.data||[]).filter((r:any)=>[e.event_id,normEvent(e.event_id)].includes(r.google_event_id)) : []),...(links.data||[]).filter((r:any)=>[e.calendar_id,e.calendar_alias].includes(r.calendar_id)&&[e.event_id,normEvent(e.event_id)].includes(r.event_id))];
        const linked = matches.find((r:any)=>r.lead_id===d.lead_id)||matches[0];
        const {calendar_alias: _alias,...event} = e;
        return {...event,linked_to_this:matches.some((r:any)=>r.lead_id===d.lead_id),linked_yt:refs.data?.find((r:any)=>r.id===linked?.lead_id)?.yt_id??null};
      })};
    }
    case 'update_lead': {
      const d = UpdateLead.parse(data);
      const lead = await sb.from('leads').select('*').eq('id',d.lead_id).maybeSingle();
      if (lead.error) throw lead.error;
      if (!lead.data) return {ok:false,error:'File não encontrada'};
      const {program_name,...rest} = d.fields;
      const patch = {...rest,...(program_name!==undefined?{client_name:program_name}:{}),...(rest.trip_start?{travel_dates:rest.trip_start}:{}),...(rest.trip_finish?{travel_end_date:rest.trip_finish}:{})};
      const merged = {...lead.data,...patch};
      if (merged.trip_start && merged.trip_finish && merged.trip_finish < merged.trip_start) return {ok:false,error:'Data final anterior à data inicial'};
      const version = lead.data.active_version ?? 0;
      const v = await sb.from('lead_versions').select('id,general_data').eq('lead_id',d.lead_id).eq('version',version).maybeSingle();
      if (v.error) throw v.error;
      const {pvp_override,...general} = patch;
      const versionPatch = {general_data:{...(v.data?.general_data||lead.data),...general},...(pvp_override!==undefined?{pvp_override}:{})};
      const saved = v.data ? await sb.from('lead_versions').update(versionPatch).eq('id',v.data.id) : await sb.from('lead_versions').insert({lead_id:d.lead_id,version,name:`V${version}`,...versionPatch});
      if (saved.error) throw saved.error;
      const r = await sb.from('leads').update(patch).eq('id',d.lead_id);
      if (r.error) throw r.error;
      // Existing DB triggers retain stage history and protected Calendar queue ownership.
      const sync = await sb.rpc('enqueue_sync',{p_target:'nethunt',p_entity:'lead',p_entity_id:d.lead_id,p_fields:[],p_reason:'crm_addon'});
      if (sync.error) throw sync.error;
      if (rest.trip_start!==undefined&&rest.trip_start!==lead.data.trip_start||rest.trip_finish!==undefined&&rest.trip_finish!==lead.data.trip_finish) {
        const cal = await sb.rpc('enqueue_sync',{p_target:'calendar',p_entity:'lead',p_entity_id:d.lead_id,p_fields:[],p_reason:'crm_addon:dates'});
        if (cal.error) throw cal.error;
      }
      await audit(sb,actor,d.lead_id,'lead_updated',{fields:Object.keys(patch),changes:Object.fromEntries(Object.entries(patch).map(([key,to])=>[key,{from:lead.data[key],to}]))});
      background(refreshLeadLabels(sb,d.lead_id));
      return {ok:true,linked:await leadCard(sb,d.lead_id,null,true,false)};
    }
    case 'stages': return { ok: true, stages: STAGES.map(([key, label, side]) => ({ key, label, side })) };
    case 'email_context': return emailContext(sb, EmailData.parse(data), actor);
    case 'search': {
      const q = z.object({ q: z.string().trim().min(2) }).parse(data).q.replace(/[%,()]/g, ' ');
      const exact = /^YT\s*-?\s*\d+$/i.test(q) ? q.toUpperCase().replace(/[\s-]/g, '') : null;
      if (exact) {
        const r = await sb.from('leads').select(LEAD_COLS).eq('yt_id', exact).limit(10);
        if (r.error) throw r.error;
        if (r.data?.length) return { ok: true, results: r.data.map(lightCard) };
      }
      const r = await sb.from('leads').select(LEAD_COLS).or([`client_name.ilike.%${q}%`, `email.ilike.%${q}%`, `yt_id.ilike.%${q}%`].join(',')).order('updated_at', { ascending: false }).limit(10);
      if (r.error) throw r.error;
      return { ok: true, results: (r.data || []).map(lightCard) };
    }
    case 'link_email': {
      const d = EmailData.extend({ lead_id: z.string().uuid() }).parse(data);
      await linkThread(sb, d, d.lead_id, 'manual', actor);
      return { ok: true, linked: await leadCard(sb, d.lead_id, 'manual') };
    }
    case 'unlink_email': {
      const d = z.object({ mailbox: z.string().email(), gmail_thread_id: z.string().optional().nullable(), rfc822_message_id: z.string().optional().nullable(), lead_id: z.string().uuid() }).parse(data);
      const mb = d.mailbox.toLowerCase();
      if (d.gmail_thread_id) await sb.from('email_links').update({ unlinked: true, linked_by: actor.label }).eq('lead_id', d.lead_id).eq('mailbox', mb).eq('gmail_thread_id', d.gmail_thread_id);
      if (d.rfc822_message_id) await sb.from('email_links').update({ unlinked: true, linked_by: actor.label }).eq('lead_id', d.lead_id).eq('rfc822_message_id', d.rfc822_message_id);
      await audit(sb, actor, d.lead_id, 'email_unlinked', { mailbox: mb, thread: d.gmail_thread_id });
      background(refreshLeadLabels(sb,d.lead_id));
      return { ok: true, linked: null };
    }
    case 'event_context': {
      const d = z.object({ calendar_id: z.string().min(1), event_id: z.string().min(1) }).parse(data);
      const eid = normEvent(d.event_id);
      const own = await sb.from('calendar_events').select('lead_id').in('google_event_id', [eid, d.event_id]).limit(1);
      let ev: any = null;
      const key = Deno.env.get('GOOGLE_CALENDAR_API_KEY'), api = Deno.env.get('LOVABLE_API_KEY');
      if (key && api) {
        const r = await fetch(`https://connector-gateway.lovable.dev/google_calendar/calendar/v3/calendars/${encodeURIComponent(d.calendar_id)}/events/${encodeURIComponent(d.event_id)}`, { headers: { Authorization: `Bearer ${api}`, 'X-Connection-Api-Key': key } });
        if (r.ok) ev = await r.json(); else await r.text();
      }
      const details = ev ? eventDetails(ev) : null;
      const event = ev ? { title: ev.summary || '', start: ev.start?.dateTime || ev.start?.date || null, end: ev.end?.dateTime || ev.end?.date || null, location: details?.location, description: details?.description, url: details?.html_link } : null;
      if (own.data?.[0]) return { ok: true, linked: await leadCard(sb, own.data[0].lead_id, 'tcc_event'), candidates: [], event };
      const link = await sb.from('calendar_event_links').select('lead_id,unlinked,link_source').eq('calendar_id', d.calendar_id).in('event_id', [eid, d.event_id]).limit(1);
      if (link.data?.[0] && !link.data[0].unlinked) return { ok: true, linked: await leadCard(sb, link.data[0].lead_id, link.data[0].link_source), candidates: [], event };
      const refs = ev ? await directCandidates(sb, `${ev.summary || ''} ${ev.description || ''}`, (ev.attendees || []).map((a: any) => a.email || ''), link.data?.[0]?.lead_id || null) : { ids: [] };
      return { ok: true, linked: null, candidates: await cards(sb, refs.ids), event };
    }
    case 'link_event': case 'unlink_event': {
      const d = z.object({ calendar_id: z.string().min(1), event_id: z.string().min(1), lead_id: z.string().uuid() }).parse(data);
      const eid = normEvent(d.event_id);
      if (action === 'unlink_event') {
        await sb.from('calendar_event_links').update({ unlinked: true }).eq('calendar_id', d.calendar_id).eq('event_id', eid).eq('lead_id', d.lead_id);
        await audit(sb, actor, d.lead_id, 'event_unlinked', { event_id: eid });
        return { ok: true, linked: null };
      }
      let title = null, start = null, html = null;
      const key = Deno.env.get('GOOGLE_CALENDAR_API_KEY'), api = Deno.env.get('LOVABLE_API_KEY');
      if (key && api) { const r = await fetch(`https://connector-gateway.lovable.dev/google_calendar/calendar/v3/calendars/${encodeURIComponent(d.calendar_id)}/events/${encodeURIComponent(d.event_id)}`, { headers: { Authorization: `Bearer ${api}`, 'X-Connection-Api-Key': key } }); if (r.ok) { const e = await r.json(); title = e.summary || null; start = e.start?.dateTime || (e.start?.date ? `${e.start.date}T00:00:00Z` : null); html = e.htmlLink || null; } else await r.text(); }
      const u = await sb.from('calendar_event_links').upsert({ calendar_id: d.calendar_id, event_id: eid, lead_id: d.lead_id, title, start_at: start, html_link: html, link_source: 'manual', unlinked: false }, { onConflict: 'calendar_id,event_id' });
      if (u.error) throw u.error;
      await audit(sb, actor, d.lead_id, 'event_linked', { event_id: eid, title });
      return { ok: true, linked: await leadCard(sb, d.lead_id, 'manual', true, false) };
    }
    case 'create_file': {
      const d = EmailData.parse(data);
      if (d.rfc822_message_id) {
        const prev = await sb.from('email_links').select('lead_id').eq('rfc822_message_id', d.rfc822_message_id).eq('link_source', 'manual').eq('linked_by', `create_file:${actor.label}`).limit(1);
        const prev2 = prev.data?.[0] ? prev : await sb.from('email_links').select('lead_id,linked_by').eq('rfc822_message_id', d.rfc822_message_id).like('linked_by', 'create_file:%').limit(1);
        if (prev2.data?.[0]) return { ok: true, linked: await leadCard(sb, prev2.data[0].lead_id, 'manual') };
      }
      const row = emailRow(d);
      let e: any = {};
      try { e = await extractWithFailover(`From: ${d.from}\nTo: ${d.to}\nSubject: ${d.subject}\nDate: ${d.date || ''}\n\n${d.body_excerpt}`); } catch (err) { console.warn('extract failed', err); }
      const yt = await sb.rpc('next_yt_id'); if (yt.error) throw yt.error;
      const name = e.clientName || row.from_name || row.from_email || 'Cliente';
      const isB2B = /agency|agência|agencia|travel|tours|dmc|b2b/i.test(`${row.from_email.split('@')[1] || ''} ${d.body_excerpt}`) && !/gmail|hotmail|outlook|yahoo|icloud/i.test(row.from_email);
      const ins = await sb.from('leads').insert({
        yt_id: yt.data, client_name: `${yt.data} - ${name}`, email: e.email || (row.direction === 'in' ? row.from_email : row.to_emails.find((x: string) => !isInternalEmail(x))) || '',
        phone: e.phone || '', destination: e.destination || 'A definir', travel_dates: e.travelStartDate || e.travelDates || 'A definir', travel_end_date: e.travelEndDate || '',
        number_of_days: e.numberOfDays || 0, dates_type: e.datesType || 'estimated', pax: e.pax || 2, language: e.language || null,
        status: 'new', nethunt_stage: 'SALES - New Lead', source: 'direct', client_type: isB2B ? 'B2B' : 'B2C', budget_level: e.budget || '€€',
        notes: [e.request, e.preferences].filter(Boolean).join('\n'), travel_style: Array.isArray(e.travelStyle) ? e.travelStyle : [], comfort_level: e.comfortLevel || '',
        created_via: 'crm_addon', created_by: actor.userId,
      }).select('id').single();
      if (ins.error) throw ins.error;
      const id = ins.data.id;
      await sb.from('email_links').upsert({ ...row, lead_id: id, link_source: 'manual', linked_by: `create_file:${actor.label}`, unlinked: false }, { onConflict: 'mailbox,gmail_message_id' });
      await linkThread(sb, d, id, 'manual', actor).catch((err) => console.warn('thread link', err));
      await sb.from('email_links').update({ linked_by: `create_file:${actor.label}` }).eq('mailbox', row.mailbox).eq('gmail_message_id', d.gmail_message_id);
      await sb.rpc('enqueue_sync', { p_target: 'nethunt', p_entity: 'lead_create_deal', p_entity_id: id, p_fields: [], p_reason: 'crm_addon' });
      await audit(sb, actor, id, 'lead_created', { via: 'crm_addon', yt_id: yt.data });
      return { ok: true, linked: await leadCard(sb, id, 'manual') };
    }
    case 'set_stage': {
      const d = z.object({ lead_id: z.string().uuid(), stage_key: z.string().min(3) }).parse(data);
      const target = STAGES.find((s) => s[0] === d.stage_key || s[1] === d.stage_key);
      if (!target) return { ok: false, error: 'Etapa desconhecida' };
      const cur = await sb.from('leads').select('nethunt_stage,status').eq('id', d.lead_id).maybeSingle();
      if (!cur.data) return { ok: false, error: 'File não encontrada' };
      const curSide = stageOf(cur.data.nethunt_stage, cur.data.status)?.[2];
      if (curSide === 'ops' && target[2] === 'sales') return { ok: false, error: 'Não é possível voltar de OPS para SALES pelo add-on' };
      if (cur.data.nethunt_stage !== target[0] || cur.data.status !== target[3]) {
        const u = await sb.from('leads').update({ nethunt_stage: target[0], status: target[3] }).eq('id', d.lead_id); if (u.error) throw u.error;
        background(audit(sb, actor, d.lead_id, 'lead_status_changed', { nethunt_stage: { from: cur.data.nethunt_stage, to: target[0] } }));
      }
      background(refreshLeadLabels(sb,d.lead_id));
      return { ok: true, linked: await leadCard(sb, d.lead_id, null, true, false) };
    }
    case 'add_note': {
      const d = z.object({ lead_id: z.string().uuid(), text: z.string().trim().min(1).max(5000) }).parse(data);
      await addLocalComment(sb, actor, d.lead_id, d.text);
      return { ok: true, linked: await leadCard(sb, d.lead_id, null, true, false) };
    }
    case 'add_payment': {
      const d = z.object({ lead_id: z.string().uuid(), kind: z.enum(['payment', 'refund']).default('payment'), amount: z.number().positive(), paid_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), method: z.enum(['wetravel', 'bank', 'cash', 'other']), method_other: z.string().trim().optional().nullable(), reference: z.string().trim().max(200).optional().nullable(), notes: z.string().max(2000).optional().nullable() }).parse(data);
      if (d.method === 'other' && !d.method_other) return { ok: false, error: 'Indique o método (outro)' };
      let q = sb.from('lead_payments').select('id').eq('lead_id', d.lead_id).eq('kind', d.kind).eq('amount', d.amount).eq('paid_at', d.paid_at).eq('method', d.method);
      if (d.reference) q = q.eq('reference', d.reference);
      const dup = await q.limit(1);
      if (dup.error) throw dup.error;
      if (dup.data?.length) return { ok: false, error: 'Este pagamento já está registado no TCC' };
      const ins = await sb.from('lead_payments').insert({ lead_id: d.lead_id, kind: d.kind, amount: d.amount, paid_at: d.paid_at, method: d.method, method_other: d.method === 'other' ? d.method_other : null, reference: d.reference || null, notes: d.notes || null });
      if (ins.error) throw ins.error;
      await audit(sb, actor, d.lead_id, 'payment_registered', { kind: d.kind, amount: d.amount, paid_at: d.paid_at, method: d.method, reference: d.reference || null });
      return { ok: true, linked: await leadCard(sb, d.lead_id, null, true, false) };
    }
    case 'add_task': {
      const d = z.object({ lead_id: z.string().uuid(), title: z.string().trim().min(1).max(300), due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable() }).parse(data);
      await createLocalTask(sb, actor, d);
      return { ok: true, linked: await leadCard(sb, d.lead_id, null, true, false) };
    }
    case 'timeline': {
      const d = z.object({ lead_id: z.string().uuid(), before: z.string().optional() }).parse(data);
      return { ok: true, items: await timeline(sb, d.lead_id, d.before) };
    }
    default: return { ok: false, error: `Ação desconhecida: ${action}` };
  }
}

if (import.meta.main) Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Método não permitido', 405);
  const sb = db();
  const actor = await authenticate(req, sb);
  if (actor instanceof Response) return actor;
  try {
    const body = z.object({ action: z.string().min(1), data: z.any().optional() }).parse(await req.json());
    return json(await handle(sb, body.action, body.data ?? {}, actor));
  } catch (e) {
    const msg = e instanceof z.ZodError ? `Dados inválidos: ${e.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}` : e instanceof Error ? e.message : String(e);
    console.error('crm-addon', msg);
    return fail(msg);
  }
});
