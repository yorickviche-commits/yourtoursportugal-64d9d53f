import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useFeatureSwitch } from '@/hooks/useFeatureSwitch';
import { SWITCHES } from '@/lib/featureSwitches';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Sparkles, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { PUBLIC_APP_URL } from '@/lib/publicUrl';
import { DECISION_SIDES, decisionAge, decisionTripStart, preparedObject, type Decision } from '@/lib/decisions';
import { PlannedActions } from './PlannedActions';
import { Prepared } from './DecisionsQueue';
import { toast } from 'sonner';

const KIND: Record<string, string> = { client_email: 'Email cliente', fse_email: 'Email FSE', payment_link: 'Link de pagamento', finance_item: 'Finanças', task: 'Tarefa', alert: 'Alerta' };
const STATUS: Record<string, string> = { open: 'Aberto', approved: 'Validado', executed: 'Executado', failed: 'Falhou', snoozed: 'Adiado', rejected: 'Rejeitado', auto_closed: 'Fechado' };
const dt = (s?: string | null) => s ? new Date(s).toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon', dateStyle: 'short', timeStyle: 'short' }) : '—';
const https = (u: unknown) => typeof u === 'string' && /^https:\/\//i.test(u) ? u : null;
const Section = ({ title, children }: { title: string; children: ReactNode }) => <section className="space-y-2 border-t border-border pt-4"><h3 className="text-sm font-semibold">{title}</h3>{children}</section>;

type Props = { id: string; rows: Decision[]; busy: boolean; onClose: () => void; actions: (d: Decision) => ReactNode; editor: (d: Decision) => ReactNode; startEdit: (d: Decision) => void; draft: Record<string, any>; setDraft: (d: Record<string, any>) => void; editing: string | null };

export default function DecisionDetail({ id, rows, busy, onClose, actions, editor, startEdit, draft, setDraft, editing }: Props) {
  const fromList = rows.find(r => r.id === id);
  const single = useQuery({ queryKey: ['decision-detail', id], enabled: !fromList, queryFn: async () => {
    const { data, error } = await supabase.from('decisions').select('*, leads(client_name, trip_start, trip_finish, nethunt_stage, travel_dates, travel_end_date)').eq('id', id).maybeSingle();
    if (error) throw error; return data as Decision | null;
  } });
  const aiApprovalsOn = useFeatureSwitch(SWITCHES.aiApprovals);
  const found = fromList || single.data || null;
  const d = found && (aiApprovalsOn || found.source_table !== 'ai_action_queue') ? found : null;
  const leadId = d?.lead_id;
  const ctx = useQuery({ queryKey: ['decision-detail-ctx', id, leadId], enabled: !!d, queryFn: async () => {
    const [events, lead, checklist, payments, ops, cal, props] = await Promise.all([
      supabase.from('decision_events').select('id, action, actor_id, created_at, reason, details').eq('decision_id', id).order('created_at', { ascending: false }).limit(50),
      leadId ? supabase.from('leads').select('yt_id, client_name, email, pax, pax_children, trip_start, trip_finish, travel_dates, travel_end_date, nethunt_stage, status, destination').eq('id', leadId).maybeSingle() : null,
      leadId ? supabase.from('workbench_checklist').select('label, status').eq('lead_id', leadId) : null,
      leadId ? supabase.from('payments_ledger').select('id, amount_gross, payment_type, status').eq('lead_id', leadId).order('created_at', { ascending: false }).limit(10) : null,
      leadId ? supabase.from('lead_operations').select('id, day_number, activity_title, supplier, booking_status, payment_status').eq('lead_id', leadId).order('day_number').limit(60) : null,
      leadId ? supabase.from('calendar_event_links').select('html_link, title, start_at').eq('lead_id', leadId).eq('unlinked', false).not('html_link', 'is', null).limit(3) : null,
      leadId ? supabase.from('proposals').select('public_token, title').eq('lead_id', leadId).not('public_token', 'is', null).order('updated_at', { ascending: false }).limit(1) : null,
    ]);
    const actorIds = [...new Set((events.data || []).map(e => e.actor_id).filter(Boolean))] as string[];
    const names = actorIds.length ? (await supabase.from('profiles').select('id, full_name').in('id', actorIds)).data || [] : [];
    return { events: events.data || [], names: Object.fromEntries(names.map((n: any) => [n.id, n.full_name])), lead: lead?.data as any, checklist: checklist?.data || [], payments: payments?.data || [], ops: ops?.data || [], cal: cal?.data || [], proposal: props?.data?.[0] };
  } });
  const started = useRef<string | null>(null);
  useEffect(() => { if (d && d.status === 'open' && d.kind !== 'finance_item' && started.current !== d.id) { started.current = d.id; startEdit(d); } }, [d, startEdit]);
  const [instr, setInstr] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const aiEdit = async () => {
    setAiBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('decision-ai-edit', { body: { instruction: instr, subject: draft.subject || '', body: draft.html || draft.body || '' } });
      if (error || data?.error) throw new Error(data?.error || error?.message);
      setDraft({ ...draft, subject: data.subject, html: data.body }); setInstr(''); toast.success('Texto adaptado — revê e guarda');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'A IA não respondeu'); } finally { setAiBusy(false); }
  };

  const p = d ? preparedObject(d.prepared) : {};
  const lead = ctx.data?.lead;
  const others = d ? rows.filter(r => r.id !== d.id && r.status === 'open' && ((d.lead_id && r.lead_id === d.lead_id) || (d.yt_ref && r.yt_ref === d.yt_ref))) : [];
  const done = ctx.data?.checklist.filter(c => c.status === 'ok' || c.status === 'na').length || 0;
  const total = ctx.data?.checklist.length || 0;
  const missing = ctx.data?.checklist.filter(c => c.status !== 'ok' && c.status !== 'na') || [];
  const threadUrl = https(p.thread_url) || https(p.gmail_thread_url) || (p.thread_id ? `https://mail.google.com/mail/u/0/#all/${p.thread_id}` : null);
  const draftUrl = https(p.gmail_draft_url) || https(p.draft_url);
  const isEmail = d && ['client_email', 'fse_email'].includes(d.kind);

  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
    <DialogContent className="p-0 gap-0 max-w-none w-screen h-[100dvh] sm:w-[min(960px,95vw)] sm:h-[92dvh] sm:rounded-lg flex flex-col overflow-hidden [&>button]:hidden">
      <header className="flex items-start gap-2 p-4 border-b border-border">
        <div className="flex-1 min-w-0 space-y-1">
          <DialogTitle className="text-base break-words">{d?.yt_ref ? `${d.yt_ref} · ` : ''}{d?.title || 'Cartão'}</DialogTitle>
          {d && <DialogDescription asChild><div className="flex flex-wrap gap-1 text-xs">
            <Badge variant="outline">{KIND[d.kind] || d.kind}</Badge>
            <Badge variant="outline">{(DECISION_SIDES as any)[d.side] || d.side}</Badge>
            <Badge variant={decisionAge(d.created_at).urgent || d.urgency === 'urgent' ? 'destructive' : 'secondary'}>{d.urgency || 'normal'} · {decisionAge(d.created_at).label}</Badge>
            <Badge variant="secondary">{STATUS[d.status] || d.status}</Badge>
            {decisionTripStart(d) && <Badge variant="outline">Serviço {new Date(decisionTripStart(d) + 'T12:00:00Z').toLocaleDateString('pt-PT')}</Badge>}
          </div></DialogDescription>}
        </div>
        <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label="Fechar" onClick={onClose}><X className="h-5 w-5" /></Button>
      </header>
      {!d ? <p className="p-4 text-sm text-muted-foreground">{single.isLoading ? 'A carregar…' : 'Cartão não encontrado'}</p> : <>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <section className="space-y-2"><h3 className="text-sm font-semibold">Porquê</h3><p className="text-sm break-words">{d.why}</p>{d.checked_note && <p className="text-xs text-muted-foreground">Verificado contra {d.checked_note}</p>}</section>
        <Section title="Rascunho / ação preparada">
          <Prepared decision={d} />
          {editing === d.id && <>{editor(d)}
            {isEmail && <div className="flex gap-2"><Input className="min-h-11 text-base" placeholder="Pede à IA: ex. mais curto, tom mais formal…" aria-label="Instrução para a IA" value={instr} onChange={e => setInstr(e.target.value)} /><Button className="min-h-11 shrink-0" variant="outline" disabled={aiBusy || busy || instr.trim().length < 2} onClick={() => void aiEdit()}><Sparkles className="h-4 w-4 mr-1" />{aiBusy ? 'A adaptar…' : 'IA'}</Button></div>}
          </>}
        </Section>
        <section className="border-t border-border pt-4"><div className="text-sm [&>div]:p-3 [&>div]:border-primary/40"><PlannedActions decision={d} /></div></section>
        <Section title="Ligações"><div className="flex flex-wrap gap-2">
          {threadUrl && <Button variant="outline" className="min-h-11" asChild><a href={threadUrl} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-1" />Thread Gmail</a></Button>}
          {draftUrl && <Button variant="outline" className="min-h-11" asChild><a href={draftUrl} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-1" />Rascunho Gmail</a></Button>}
          {d.lead_id && ([['dados_gerais', 'Dados'], ['travel_planner', 'Plano'], ['custos', 'Custos'], ['operacoes', 'Operações']] as const).map(([t, l]) => <Button key={t} variant="outline" className="min-h-11" asChild><Link to={`/leads/${d.lead_id}?tab=${t}`}>{l}</Link></Button>)}
          {ctx.data?.cal.map((c: any, i: number) => <Button key={i} variant="outline" className="min-h-11" asChild><a href={c.html_link} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-1" />Reservas YT{c.start_at ? ` · ${new Date(c.start_at).toLocaleDateString('pt-PT')}` : ''}</a></Button>)}
          {ctx.data?.proposal && <Button variant="outline" className="min-h-11" asChild><a href={`${PUBLIC_APP_URL}/proposal/${ctx.data.proposal.public_token}`} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4 mr-1" />Proposta digital</a></Button>}
        </div></Section>
        {lead && <Section title="Contexto da file">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Cliente</dt><dd className="break-words">{lead.client_name}{lead.email ? ` · ${lead.email}` : ''}</dd>
            <dt className="text-muted-foreground">Datas</dt><dd>{lead.trip_start || lead.travel_dates || '—'} → {lead.trip_finish || lead.travel_end_date || '—'}</dd>
            <dt className="text-muted-foreground">Pax</dt><dd>{lead.pax ?? '—'}{lead.pax_children ? ` + ${lead.pax_children} crianças` : ''}</dd>
            <dt className="text-muted-foreground">Estado</dt><dd>{lead.nethunt_stage || lead.status || '—'}</dd>
            <dt className="text-muted-foreground">Checklist</dt><dd>{total ? `${Math.round(done / total * 100)}% (${done}/${total})` : '—'}</dd>
          </dl>
          {missing.length > 0 && <p className="text-xs"><span className="text-muted-foreground">Falta:</span> {missing.map(m => m.label).join(' · ')}</p>}
          {ctx.data!.payments.length > 0 && <div className="text-xs space-y-0.5"><p className="font-medium">Pagamentos</p>{ctx.data!.payments.map((x: any) => <p key={x.id}>{x.payment_type} · {Number(x.amount_gross).toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })} · {x.status}</p>)}</div>}
          {ctx.data!.ops.filter((o: any) => o.booking_status !== 'confirmed' || o.payment_status !== 'paid').length > 0 && <div className="text-xs space-y-0.5"><p className="font-medium">Operações por fechar</p>{ctx.data!.ops.filter((o: any) => o.booking_status !== 'confirmed' || o.payment_status !== 'paid').slice(0, 12).map((o: any) => <p key={o.id} className="break-words">Dia {o.day_number} · {o.activity_title || '—'}{o.supplier ? ` (${o.supplier})` : ''} · {o.booking_status} / {o.payment_status}</p>)}</div>}
        </Section>}
        <Section title="Histórico">
          {ctx.data?.events.length ? <ul className="text-xs space-y-1">{ctx.data.events.map((e: any) => <li key={e.id}>{dt(e.created_at)} · <strong>{e.action}</strong> · {e.actor_id ? ctx.data!.names[e.actor_id] || 'Utilizador' : 'Sistema/agente'}{e.reason ? ` — ${e.reason}` : ''}</li>)}</ul> : <p className="text-xs text-muted-foreground">Sem eventos registados. Criado {dt(d.created_at)} por {d.created_by_label || 'sistema'}.</p>}
          {others.length > 0 && <div className="text-xs space-y-1"><p className="font-medium">Outras cards abertas desta file</p>{others.map(o => <Link key={o.id} to={`/cockpit?card=${o.id}`} className="block underline min-h-8">{KIND[o.kind] || o.kind} · {o.title}</Link>)}</div>}
        </Section>
      </div>
      <footer className="border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-background">{actions(d)}</footer>
      </>}
    </DialogContent>
  </Dialog>;
}
