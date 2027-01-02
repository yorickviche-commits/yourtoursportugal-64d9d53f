import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { guidePhotoUrl } from '@/hooks/useGuidePortal';
import { formatEur, lisbonTime, parseAmountCents, parseProgramme, programmeToText } from '@/lib/guide/logic';
import { toTravelPlanDateIso } from '@/lib/travelPlanDates';

const db = supabase as any;
const NO_GUIDE = 'none';

type Form = {
  guide_id: string; service_date: string; title: string; client_label: string; programme: string;
  pickup_time: string; pickup_location: string; expected_end: string; duration: string; fee: string; mbway: string;
  note: string; vehicle_kind: string; vehicle: string; vehicle_pickup_time: string; vehicle_pickup_place: string;
  vehicle_return_place: string; is_test: boolean;
};
const EMPTY: Form = {
  guide_id: NO_GUIDE, service_date: '', title: '', client_label: '', programme: '', pickup_time: '', pickup_location: '',
  expected_end: '', duration: 'full', fee: '', mbway: '', note: '', vehicle_kind: 'none', vehicle: '', vehicle_pickup_time: '',
  vehicle_pickup_place: '', vehicle_return_place: '', is_test: false,
};
const hhmm = (v: unknown) => (v ? String(v).slice(0, 5) : '');
const euros = (cents: unknown) => (cents ? (Number(cents) / 100).toFixed(2).replace('.', ',') : '');
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const STATUS: Record<string, string> = { draft: 'Sem OK', confirmed: 'OK dado', in_progress: 'Em curso', done: 'Fechado' };

/** Bloco "Serviço do guia" por dia. Gravar aqui não mexe no calendário nem nos Custos. */
export default function GuideServiceBlock({ leadId, dayNumber, activeVersion, startDate }: {
  leadId: string; dayNumber: number; activeVersion: number; startDate?: string | null;
}) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const touched = useRef(false);

  const services = useQuery({
    queryKey: ['guide_services', leadId],
    enabled: !!leadId,
    queryFn: async () => {
      const { data, error } = await db.from('guide_services').select('*').eq('lead_id', leadId);
      if (error) throw error;
      return (data || []) as any[];
    },
  });
  const row = services.data?.find(r => r.day_number === dayNumber) ?? null;

  const guides = useQuery({
    queryKey: ['guides_list'],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await db.from('guides').select('id, name, active').order('name');
      if (error) throw error;
      return (data || []) as { id: string; name: string; active: boolean }[];
    },
  });
  const dayOps = useQuery({
    queryKey: ['lead_day_ops', leadId],
    enabled: open && !!leadId,
    queryFn: async () => {
      const { data, error } = await supabase.from('lead_day_ops').select('*').eq('lead_id', leadId);
      if (error) throw error;
      return data || [];
    },
  });
  const context = useQuery({
    queryKey: ['guide_service_context', leadId, activeVersion],
    enabled: open && !!leadId,
    queryFn: async () => {
      const [plan, lead] = await Promise.all([
        supabase.from('travel_plans').select('days').eq('lead_id', leadId).eq('version', activeVersion).order('updated_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('leads').select('client_name, pax').eq('id', leadId).maybeSingle(),
      ]);
      return { days: ((plan.data as any)?.days ?? []) as any[], lead: lead.data as any };
    },
  });
  const extra = useQuery({
    queryKey: ['guide_service_extra', row?.id],
    enabled: open && !!row?.id,
    queryFn: async () => {
      const [entries, logs, history] = await Promise.all([
        db.from('guide_entries').select('*').eq('service_id', row.id).order('created_at'),
        db.from('guide_vehicle_logs').select('*').eq('service_id', row.id).order('logged_at'),
        db.from('guide_service_history').select('*').eq('service_id', row.id).order('changed_at', { ascending: false }).limit(60),
      ]);
      return { entries: (entries.data || []) as any[], logs: (logs.data || []) as any[], history: (history.data || []) as any[] };
    },
  });

  // Serviço gravado → formulário; sem serviço → pré-preenchido com os dados do dia e do travel plan LIVE.
  useEffect(() => {
    if (!open || touched.current || services.isLoading) return;
    if (row) {
      setForm({
        guide_id: row.guide_id ?? NO_GUIDE, service_date: row.service_date ?? '', title: row.title ?? '', client_label: row.client_label ?? '',
        programme: programmeToText(row.programme), pickup_time: hhmm(row.pickup_time), pickup_location: row.pickup_location ?? '',
        expected_end: hhmm(row.expected_end), duration: row.duration, fee: euros(row.fee_cents), mbway: euros(row.mbway_cents),
        note: row.note ?? '', vehicle_kind: row.vehicle_kind, vehicle: row.vehicle ?? '', vehicle_pickup_time: hhmm(row.vehicle_pickup_time),
        vehicle_pickup_place: row.vehicle_pickup_place ?? '', vehicle_return_place: row.vehicle_return_place ?? '', is_test: !!row.is_test,
      });
      return;
    }
    if (dayOps.isLoading || context.isLoading || guides.isLoading) return;
    const ops: any = dayOps.data?.find((d: any) => d.day_number === dayNumber);
    const planDay = context.data?.days.find((d: any) => Number(d.day_number) === dayNumber);
    const parts = String(context.data?.lead?.client_name ?? '').split(' - ').filter(p => !/^YT\d+$/i.test(p.trim()));
    const pax = context.data?.lead?.pax;
    const known = guides.data?.find(g => g.active && ops?.guide_name && g.name.trim().toLowerCase() === String(ops.guide_name).trim().toLowerCase());
    setForm({
      ...EMPTY,
      guide_id: known?.id ?? NO_GUIDE,
      service_date: toTravelPlanDateIso(planDay?.date) ?? (startDate ? addDays(startDate, dayNumber - 1) : ''),
      title: planDay?.title ?? '',
      client_label: [parts[0]?.trim(), pax ? `${pax} pax` : null].filter(Boolean).join(' · '),
      programme: ((planDay?.bullets ?? []) as any[]).map(b => (typeof b === 'string' ? b : String(b?.text ?? b?.title ?? '')).replace(/\*\*/g, '').trim()).filter(Boolean).join('\n'),
      pickup_time: hhmm(ops?.pickup_time), pickup_location: ops?.pickup_location ?? '',
      fee: ops?.guide_payment_amount ? Number(ops.guide_payment_amount).toFixed(2).replace('.', ',') : '',
      note: ops?.notes_guide ?? '',
      vehicle_kind: ops?.vehicle ? 'company' : 'none', vehicle: ops?.vehicle ?? '', vehicle_pickup_place: ops?.vehicle_pickup ?? '',
    });
  }, [open, row, services.isLoading, dayOps.isLoading, dayOps.data, context.isLoading, context.data, guides.isLoading, guides.data, dayNumber, startDate]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { touched.current = true; setForm(f => ({ ...f, [k]: v })); };
  const refresh = () => {
    touched.current = false;
    qc.invalidateQueries({ queryKey: ['guide_services', leadId] });
    qc.invalidateQueries({ queryKey: ['guide_service_extra'] });
  };
  const time = (v: string) => (/^\d{1,2}:\d{2}$/.test(v.trim()) ? v.trim() : null);
  const text = (v: string) => (v.trim() === '' ? null : v.trim());
  const money = (v: string) => (v.trim() === '' ? 0 : parseAmountCents(v));

  const save = async (ok?: boolean) => {
    const fee = money(form.fee); const mbway = money(form.mbway);
    if (fee == null || mbway == null) { toast.error('Honorário ou MB Way inválido'); return; }
    const payload: any = {
      lead_id: leadId, day_number: dayNumber, guide_id: form.guide_id === NO_GUIDE ? null : form.guide_id,
      service_date: form.service_date || null, title: text(form.title), client_label: text(form.client_label),
      programme: parseProgramme(form.programme), pickup_time: time(form.pickup_time), pickup_location: text(form.pickup_location),
      expected_end: time(form.expected_end), duration: form.duration, fee_cents: fee, mbway_cents: mbway, note: text(form.note),
      vehicle_kind: form.vehicle_kind, vehicle: text(form.vehicle), vehicle_pickup_time: time(form.vehicle_pickup_time),
      vehicle_pickup_place: text(form.vehicle_pickup_place), vehicle_return_place: text(form.vehicle_return_place), is_test: form.is_test,
    };
    if (ok === true) payload.ok_at = new Date().toISOString();
    if (ok === false) payload.ok_at = null;
    setBusy(true);
    const { error } = await db.from('guide_services').upsert(payload, { onConflict: 'lead_id,day_number' });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(ok === true ? 'OK dado ao guia' : ok === false ? 'OK retirado: o guia deixa de ver o serviço' : 'Serviço do guia gravado');
    refresh();
  };
  const check = async (entry: any) => {
    const { error } = await db.from('guide_entries')
      .update(entry.checked_at ? { checked_at: null, checked_by: null } : { checked_at: new Date().toISOString(), checked_by: user?.id })
      .eq('id', entry.id);
    if (error) toast.error(error.message); else refresh();
  };
  const openPhoto = async (path: string) => {
    try { window.open(await guidePhotoUrl(path), '_blank', 'noopener'); } catch (e: any) { toast.error(e.message); }
  };

  const guideName = guides.data?.find(g => g.id === row?.guide_id)?.name;
  const summary = row
    ? [STATUS[row.status] ?? row.status, guideName, row.service_date, row.is_test ? 'teste' : null].filter(Boolean).join(' · ')
    : 'guia externo, OK, honorário, viatura';
  const field = (k: keyof Form, label: string, ph = '', type = 'text') => (
    <label className="flex flex-col gap-0.5">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <Input type={type} className="h-8 text-xs" value={form[k] as string} onChange={e => set(k, e.target.value as any)} placeholder={ph} />
    </label>
  );
  const select = (k: keyof Form, label: string, options: [string, string][]) => (
    <label className="flex flex-col gap-0.5">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <Select value={form[k] as string} onValueChange={v => set(k, v as any)}>
        <SelectTrigger className="h-8 text-xs" aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
      </Select>
    </label>
  );
  const okGiven = !!row?.ok_at;
  const pending = (row?.pending_changes ?? []).length;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="my-2 rounded border bg-muted/10">
      <CollapsibleTrigger className="flex min-h-[40px] w-full items-center gap-2 px-3 py-2 text-left">
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        <span className="text-xs font-semibold">Serviço do guia</span>
        <span className="flex-1 truncate text-[10px] text-muted-foreground">{summary}</span>
        {okGiven && <Badge variant="secondary" className="text-[10px]">OK</Badge>}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid grid-cols-1 gap-2 px-3 pb-3 sm:grid-cols-3">
          {select('guide_id', 'Guia externo', [[NO_GUIDE, 'Sem guia'], ...((guides.data ?? []).filter(g => g.active || g.id === form.guide_id).map(g => [g.id, g.name] as [string, string]))])}
          {field('service_date', 'Data', '', 'date')}
          {select('duration', 'Duração', [['full', 'Dia inteiro'], ['half', 'Meio dia']])}
          {field('title', 'Título para o guia')}
          {field('client_label', 'Cliente (o que o guia vê)')}
          {field('pickup_time', 'Hora pick-up', '09:00')}
          {field('pickup_location', 'Local pick-up')}
          {field('expected_end', 'Fim previsto', '18:00')}
          {field('fee', 'Honorário (€)', '0,00')}
          {field('mbway', 'MB Way para despesas (€)', '0,00')}
          {select('vehicle_kind', 'Viatura', [['none', 'Sem viatura'], ['company', 'Viatura da empresa'], ['own', 'Viatura do guia']])}
          {form.vehicle_kind === 'company' && <>
            {field('vehicle', 'Qual viatura')}
            {field('vehicle_pickup_time', 'Levantar às', '08:00')}
            {field('vehicle_pickup_place', 'Levantar em')}
            {field('vehicle_return_place', 'Entregar em')}
          </>}
          <label className="flex flex-col gap-0.5 sm:col-span-3">
            <span className="text-[10px] text-muted-foreground">Programa para o guia (uma linha por passo; a hora no início é opcional, ex.: 10:15 Visita à quinta)</span>
            <Textarea className="min-h-[72px] text-xs" value={form.programme} onChange={e => set('programme', e.target.value)} />
          </label>
          <label className="flex flex-col gap-0.5 sm:col-span-3">
            <span className="text-[10px] text-muted-foreground">Nota para o guia</span>
            <Textarea className="min-h-[48px] text-xs" value={form.note} onChange={e => set('note', e.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-xs sm:col-span-3">
            <Switch checked={form.is_test} onCheckedChange={v => set('is_test', v)} aria-label="Serviço de teste" />
            Serviço de teste (saída e chegada em qualquer dia; as despesas não entram nas Operações)
          </label>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
            <Button size="sm" variant="outline" disabled={busy} onClick={() => save()}>
              {busy && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}Gravar
            </Button>
            {okGiven
              ? <Button size="sm" variant="outline" disabled={busy} onClick={() => save(false)}>Retirar OK</Button>
              : <Button size="sm" disabled={busy || form.guide_id === NO_GUIDE || !form.service_date} onClick={() => save(true)}>Gravar e dar OK ao guia</Button>}
            <span className="text-[10px] text-muted-foreground">
              {okGiven
                ? `OK dado em ${new Date(row.ok_at).toLocaleString('pt-PT')}${pending ? ` · ${pending} alteração(ões) por ver pelo guia` : ''}`
                : 'O guia só vê o serviço depois do OK. Mudar de guia anula o OK.'}
            </span>
          </div>

          {row && (
            <div className="space-y-2 border-t pt-2 text-xs sm:col-span-3">
              <p>
                <span className="text-muted-foreground">Saída real:</span> {lisbonTime(row.departed_at) || '—'}
                <span className="ml-3 text-muted-foreground">Chegada real:</span> {lisbonTime(row.arrived_at) || '—'}
              </p>
              {(extra.data?.logs ?? []).map(v => (
                <p key={v.id}>
                  <span className="text-muted-foreground">{v.kind === 'pickup' ? 'Viatura levantada' : 'Viatura entregue'}:</span>{' '}
                  {lisbonTime(v.logged_at)} · {v.km} km · {[v.damage, v.fuel && `depósito ${v.fuel}`, v.exterior && `exterior ${v.exterior}`, v.interior && `interior ${v.interior}`, v.keys && `chaves ${v.keys}`].filter(Boolean).join(' · ')}
                  {(v.photos ?? []).map((p: string, i: number) => (
                    <button key={p} type="button" className="ml-2 text-primary underline" onClick={() => openPhoto(p)}>foto {i + 1}</button>
                  ))}
                </p>
              ))}
              {(extra.data?.entries ?? []).length > 0 && <p className="font-semibold">Contas do guia</p>}
              {(extra.data?.entries ?? []).map(e => (
                <div key={e.id} className="flex flex-wrap items-center gap-2">
                  <span className="flex-1">
                    {e.kind === 'expense' ? 'Despesa' : 'Recebido do cliente'} · {[e.category, e.description].filter(Boolean).join(' · ') || '—'} · <strong>{formatEur(e.amount_cents)}</strong>
                    {e.ops_effect && (
                      <span className="text-muted-foreground">
                        {' '}· {e.ops_effect.action === 'fill' ? `Real de "${e.ops_effect.line}"` : 'linha nova nas Operações'}{e.ops_effect.applied ? '' : ' (teste: não aplicado)'}
                      </span>
                    )}
                  </span>
                  {e.photo_path && <button type="button" className="text-primary underline" onClick={() => openPhoto(e.photo_path)}>foto</button>}
                  <Button size="sm" variant={e.checked_at ? 'secondary' : 'outline'} className="h-7 text-[11px]" onClick={() => check(e)}>
                    {e.checked_at ? 'Conferido' : 'Conferir'}
                  </Button>
                </div>
              ))}
              {(extra.data?.history ?? []).length > 0 && (
                <details>
                  <summary className="cursor-pointer text-muted-foreground">Histórico ({extra.data!.history.length})</summary>
                  <ul className="mt-1 space-y-0.5">
                    {extra.data!.history.map(h => (
                      <li key={h.id} className="text-[11px] text-muted-foreground">
                        {new Date(h.changed_at).toLocaleString('pt-PT')} · {h.field}: {h.old_value ?? '—'} → {h.new_value ?? '—'}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
