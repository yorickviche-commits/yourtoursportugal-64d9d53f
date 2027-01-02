import { useState } from 'react';
import { Camera, Loader2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { fieldLabel, shortDate, tr, type GuideLang } from '@/lib/guide/i18n';
import {
  EXPENSE_CATEGORIES, formatEur, lisbonTime, minutesLate, nextStep, parseAmountCents, serviceTotals,
  type GuideEntry, type GuideService,
} from '@/lib/guide/logic';
import { guidePhotoUrl, uploadGuidePhoto, useGuideActions } from '@/hooks/useGuidePortal';
import { BottomSheet, btnP, btnS, fieldCls } from './GuideUi';
import { stepLabel } from './GuideHome';

type Sheet =
  | { type: 'entry'; kind: 'expense' | 'receipt'; entry: GuideEntry | null }
  | { type: 'vehicle'; kind: 'pickup' | 'return' }
  | null;

interface Props {
  lang: GuideLang;
  today: string;
  userId: string;
  service: GuideService;
  tab: 'prog' | 'exp';
  onTab: (t: 'prog' | 'exp') => void;
}

const changeValue = (lang: GuideLang, field: string, v: unknown): string => {
  if (v == null || v === '') return '—';
  if (field === 'fee_cents' || field === 'mbway_cents') return formatEur(Number(v));
  if (field === 'service_date') return shortDate(lang, String(v));
  if (field === 'duration') return tr(lang, v === 'half' ? 'Meio dia' : 'Dia inteiro');
  if (field === 'vehicle_kind') return tr(lang, v === 'company' ? 'Viatura' : v === 'own' ? 'Viatura do guia' : 'Sem viatura');
  if (/_time$|expected_end/.test(field)) return String(v).slice(0, 5);
  return String(v);
};

export default function GuideServiceDetail({ lang, today, userId, service: s, tab, onTab }: Props) {
  const t = (x: string) => tr(lang, x);
  const actions = useGuideActions();
  const [sheet, setSheet] = useState<Sheet>(null);
  const step = nextStep(s, today);
  const totals = serviceTotals(s);
  const company = s.vehicle_kind === 'company';
  const pickup = s.vehicle_logs.find(v => v.kind === 'pickup');
  const ret = s.vehicle_logs.find(v => v.kind === 'return');

  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : t('Não foi possível guardar. Tenta outra vez.'));
  const clock = (kind: 'out' | 'in') => actions.clock.mutate({ serviceId: s.id, kind }, { onError: fail });
  const late = (planned: string | null, actual: string | null) => {
    const d = minutesLate(planned, actual);
    if (planned == null || d == null) return '';
    return `${t('previsto')} ${planned} · ${d === 0 ? t('à hora') : d > 0 ? `${d} ${t('min depois')}` : `${-d} ${t('min antes')}`}`;
  };
  const seg = (on: boolean) => cn('min-h-[44px] rounded-[10px] font-bold', on ? 'bg-guide text-white' : 'bg-guide-soft text-guide');

  return (
    <>
      {s.pending_changes.length > 0 && (
        <div role="alert" className="flex flex-none flex-col gap-2 rounded-xl bg-guide-warn px-3.5 py-3">
          <strong>{t('A equipa alterou este serviço')}</strong>
          {s.pending_changes.map((c, i) => (
            <span key={i}>
              {fieldLabel(lang, c.field)}
              {c.field === 'programme' ? '' : `: ${changeValue(lang, c.field, c.old)} → ${changeValue(lang, c.field, c.new)}`}
            </span>
          ))}
          <button type="button" className={btnP} disabled={actions.ackChanges.isPending}
            onClick={() => actions.ackChanges.mutate(s.id, { onError: fail })}>{t('Vi a alteração')}</button>
        </div>
      )}
      <div className="grid flex-none grid-cols-2 gap-1.5">
        <button type="button" onClick={() => onTab('prog')} aria-pressed={tab === 'prog'} className={seg(tab === 'prog')}>{t('Serviço')}</button>
        <button type="button" onClick={() => onTab('exp')} aria-pressed={tab === 'exp'} className={seg(tab === 'exp')}>{t('Contas')}</button>
      </div>

      {tab === 'prog' && (
        <>
          {(step === 'out' || step === 'in') && (
            <button type="button" disabled={actions.clock.isPending} onClick={() => clock(step)}
              className="min-h-[64px] w-full flex-none rounded-[14px] bg-guide-amber text-[19px] font-extrabold text-guide-ink disabled:opacity-60">
              {stepLabel(lang, step)}
            </button>
          )}
          {!s.departed_at && !s.is_test && s.date !== today && (
            <p className="m-0 flex-none text-sm text-guide-muted">{t('Só podes registar a saída e a chegada no dia do serviço.')}</p>
          )}
          {s.departed_at && (
            <div className="grid flex-none grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1 font-semibold">
                {t('Saída')}
                <span className={cn(fieldCls, 'flex items-center font-bold')}>{lisbonTime(s.departed_at)}</span>
                <span className="text-[13px] font-normal text-guide-muted">{late(s.pickup_time, s.departed_at)}</span>
              </div>
              {s.arrived_at && (
                <div className="flex flex-col gap-1 font-semibold">
                  {t('Chegada')}
                  <span className={cn(fieldCls, 'flex items-center font-bold')}>{lisbonTime(s.arrived_at)}</span>
                  <span className="text-[13px] font-normal text-guide-muted">{late(s.expected_end, s.arrived_at)}</span>
                </div>
              )}
            </div>
          )}
          <div className="flex-none rounded-[14px] bg-guide-soft p-4">
            <span>{shortDate(lang, s.date)} · {t('pick-up')}{s.is_test ? ` · ${t('Serviço de teste')}` : ''}</span>
            <strong className="block text-[32px] leading-[1.15]">{s.pickup_time || t('Sem hora')}</strong>
            <strong>{s.pickup_location}</strong>
          </div>
          <div className="grid flex-none grid-cols-[96px_1fr] gap-x-3 gap-y-2">
            <span className="text-guide-muted">{t('Cliente')}</span><span>{s.client || '—'}</span>
            {!company && <><span className="text-guide-muted">{t('Viatura')}</span><span>{t(s.vehicle_kind === 'own' ? 'Viatura do guia' : 'Sem viatura')}</span></>}
            <span className="text-guide-muted">{t('Honorário')}</span>
            <span>{formatEur(s.fee_cents)} · {t(s.duration === 'half' ? 'Meio dia' : 'Dia inteiro')}{s.expected_end ? ` · ${t('Fim previsto')} ${s.expected_end}` : ''}</span>
            <span className="text-guide-muted">{t('MB Way')}</span>
            <span>{s.mbway_cents > 0 ? `${formatEur(s.mbway_cents)} ${t('para despesas')}` : '—'}</span>
          </div>
          {company && (
            <div className="flex flex-none flex-col gap-2.5 rounded-[14px] border border-[#c3d3ea] px-4 py-3.5">
              <strong className="text-[17px]">{s.vehicle || t('Viatura')}</strong>
              <div className="flex flex-col gap-2 border-t border-[#dce4ef] pt-2.5">
                <span>
                  <strong>{t('Levantar')}</strong><br />
                  {[s.vehicle_pickup_time, s.vehicle_pickup_place].filter(Boolean).join(' · ') || '—'}<br />
                  <span className="text-guide-muted">
                    {pickup ? `${t('Levantada às')} ${lisbonTime(pickup.logged_at)} · ${pickup.km} km` : t('Regista os quilómetros antes de sair')}
                  </span>
                </span>
                {!pickup && <button type="button" className={btnS} onClick={() => setSheet({ type: 'vehicle', kind: 'pickup' })}>{t('Levantar viatura')}</button>}
              </div>
              <div className="flex flex-col gap-2 border-t border-[#dce4ef] pt-2.5">
                <span>
                  <strong>{t('Entregar')}</strong><br />
                  {s.vehicle_return_place || '—'}<br />
                  <span className="text-guide-muted">
                    {ret ? `${t('Entregue às')} ${lisbonTime(ret.logged_at)} · ${ret.km} km` : t('Limpa, atestada e com as chaves no local')}
                  </span>
                </span>
                {pickup && !ret && <button type="button" className={btnS} onClick={() => setSheet({ type: 'vehicle', kind: 'return' })}>{t('Entregar viatura')}</button>}
              </div>
            </div>
          )}
          {s.programme.length > 0 && <strong className="text-[17px]">{t('Programa')}</strong>}
          {s.programme.map((p, i) => (
            <div key={i} className="flex flex-none gap-3"><strong className="w-12 flex-none">{p.h}</strong><span className="flex-1">{p.t}</span></div>
          ))}
          {s.note && <div className="flex-none whitespace-pre-line rounded-xl bg-guide-note px-3.5 py-3"><strong>{t('Nota da equipa.')}</strong> {s.note}</div>}
        </>
      )}

      {tab === 'exp' && (
        <>
          <div className="grid flex-none grid-cols-2 gap-2">
            <button type="button" className={cn(btnP, 'px-1.5')} onClick={() => setSheet({ type: 'entry', kind: 'expense', entry: null })}>{t('Nova despesa')}</button>
            <button type="button" className={cn(btnS, 'px-1.5')} onClick={() => setSheet({ type: 'entry', kind: 'receipt', entry: null })}>{t('Recebi do cliente')}</button>
          </div>
          {s.entries.map(e => (
            <button key={e.id} type="button" disabled={e.checked} onClick={() => setSheet({ type: 'entry', kind: e.kind, entry: e })}
              className="flex min-h-[60px] flex-none items-center gap-3 border-t border-guide-line bg-white pt-3 text-left text-guide-ink">
              <span className="min-w-0 flex-1">
                <strong>{e.description || (e.kind === 'expense' ? t(e.category || 'Outros') : t('Recebido do cliente'))}</strong><br />
                <span className="text-guide-muted">
                  {[e.kind === 'expense' && e.category ? t(e.category) : null, t(e.checked ? 'Conferido pela equipa' : 'Por conferir')].filter(Boolean).join(' · ')}
                </span>
              </span>
              <strong className="whitespace-nowrap text-[17px]">{formatEur(e.amount_cents)}</strong>
              {!e.checked && <Pencil className="h-5 w-5 flex-none text-guide" aria-hidden="true" />}
            </button>
          ))}
          {s.entries.length === 0 && <p className="m-0 text-guide-muted">{t('Sem despesas nem recebimentos neste serviço.')}</p>}
          <div className="grid flex-none grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 rounded-[14px] bg-guide-soft p-3.5">
            <span>{t('Honorário')}</span><strong className="text-right">{formatEur(totals.fee)}</strong>
            <span>{t('Despesas')}</span><strong className="text-right">{formatEur(totals.expenses)}</strong>
            <span>{t('MB Way recebido')}</span><strong className="text-right">{formatEur(-totals.mbway)}</strong>
            <span>{t('Recebido do cliente')}</span><strong className="text-right">{formatEur(-totals.received)}</strong>
            <strong>{t(totals.balance < 0 ? 'Saldo a devolver' : 'Saldo a receber')}</strong>
            <strong className="text-right">{formatEur(Math.abs(totals.balance))}</strong>
          </div>
        </>
      )}

      {sheet?.type === 'entry' && (
        <EntrySheet lang={lang} userId={userId} service={s} kind={sheet.kind} entry={sheet.entry} onClose={() => setSheet(null)} />
      )}
      {sheet?.type === 'vehicle' && (
        <VehicleSheet lang={lang} userId={userId} service={s} kind={sheet.kind} pickupKm={pickup?.km ?? null} onClose={() => setSheet(null)} />
      )}
    </>
  );
}

function EntrySheet({ lang, userId, service, kind, entry, onClose }: {
  lang: GuideLang; userId: string; service: GuideService; kind: 'expense' | 'receipt'; entry: GuideEntry | null; onClose: () => void;
}) {
  const t = (x: string) => tr(lang, x);
  const actions = useGuideActions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [step, setStep] = useState<'pick' | 'form'>(kind === 'expense' && !entry ? 'pick' : 'form');
  const [uploading, setUploading] = useState(false);
  const [cat, setCat] = useState(entry?.category ?? '');
  const [name, setName] = useState(entry?.description ?? '');
  const [amount, setAmount] = useState(entry ? (entry.amount_cents / 100).toFixed(2).replace('.', ',') : '');
  const cents = parseAmountCents(amount);
  const busy = actions.saveEntry.isPending || actions.deleteEntry.isPending;
  const cantSave = busy || cents == null || (kind === 'expense' && !cat);
  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : t('Não foi possível guardar. Tenta outra vez.'));

  const title = kind === 'expense' ? t(entry ? 'Editar despesa' : 'Nova despesa') : t(entry ? 'Editar recebimento' : 'Novo recebimento');

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      setPhoto(await uploadGuidePhoto(userId, service.id, file));
      setStep('form');
    } catch (e) { fail(e); } finally { setUploading(false); }
  };
  const viewPhoto = async (path: string) => {
    try { window.open(await guidePhotoUrl(path), '_blank', 'noopener'); } catch (e) { fail(e); }
  };
  const save = () => {
    if (cents == null) return;
    actions.saveEntry.mutate(
      { serviceId: service.id, entryId: entry?.id, kind, category: kind === 'expense' ? cat : null, description: name.trim(), amountCents: cents, photoPath: photo },
      { onSuccess: onClose, onError: fail },
    );
  };
  const effect = entry?.ops_effect;
  const photoPath = photo ?? entry?.photo_path ?? null;

  return (
    <BottomSheet title={title} closeLabel={t('Fechar')} onClose={onClose}>
      {step === 'pick' ? (
        <>
          <label className="relative flex min-h-[92px] flex-none cursor-pointer items-center justify-center gap-3 rounded-[14px] bg-guide text-lg font-extrabold text-white">
            {uploading ? <Loader2 className="h-[30px] w-[30px] animate-spin" aria-hidden="true" /> : <Camera className="h-[30px] w-[30px]" aria-hidden="true" />}
            {t('Fotografar talão')}
            <input className="sr-only" type="file" accept="image/*" capture="environment" disabled={uploading} onChange={e => void pick(e.target.files?.[0])} />
          </label>
          <span className="text-guide-muted">{t('Depois escolhe a categoria e escreve o valor.')}</span>
        </>
      ) : (
        <>
          {photoPath && (
            <div className="flex flex-none items-center justify-between gap-3 rounded-xl bg-guide-soft px-3.5 py-3">
              <strong>{t('Foto anexada')}</strong>
              <button type="button" className="min-h-[44px] font-bold text-guide underline" onClick={() => void viewPhoto(photoPath)}>{t('Ver foto')}</button>
            </div>
          )}
          {effect && (
            <div className="flex-none rounded-xl bg-guide-note px-3.5 py-3">
              <strong>{effect.action === 'fill' ? `${t('Associado à despesa prevista:')} ${effect.line ?? ''}` : t('Sem despesa prevista. Entra como linha nova.')}</strong>
              {!effect.applied && <><br />{t('Serviço de teste: nada muda nas contas da equipa.')}</>}
            </div>
          )}
          {kind === 'expense' && (
            <label className="flex flex-none flex-col gap-1.5 font-semibold">
              {t('Categoria')}
              <select className={fieldCls} value={cat} onChange={e => setCat(e.target.value)}>
                <option value="">{t('Escolher…')}</option>
                {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{t(c)}</option>)}
              </select>
            </label>
          )}
          <div className="flex flex-none gap-2.5">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5 font-semibold">
              {t('O que foi')}
              <input className={fieldCls} value={name} onChange={e => setName(e.target.value)} maxLength={120} />
            </label>
            <label className="flex w-28 flex-none flex-col gap-1.5 font-semibold">
              {t('Valor (€)')}
              <input className={cn(fieldCls, 'text-right font-bold', amount && cents == null && 'border-red-600')} inputMode="decimal"
                value={amount} onChange={e => setAmount(e.target.value)} placeholder="0,00" />
            </label>
          </div>
          <div className="grid flex-none grid-cols-2 gap-2">
            {entry ? (
              <button type="button" className={btnS} disabled={busy} onClick={() => actions.deleteEntry.mutate(entry.id, { onSuccess: onClose, onError: fail })}>{t('Apagar')}</button>
            ) : (
              <button type="button" className={btnS} onClick={onClose}>{t('Cancelar')}</button>
            )}
            <button type="button" className={cn(btnP, 'px-1.5')} disabled={cantSave} onClick={save}>{t('Guardar')}</button>
          </div>
        </>
      )}
    </BottomSheet>
  );
}

function VehicleSheet({ lang, userId, service, kind, pickupKm, onClose }: {
  lang: GuideLang; userId: string; service: GuideService; kind: 'pickup' | 'return'; pickupKm: number | null; onClose: () => void;
}) {
  const t = (x: string) => tr(lang, x);
  const actions = useGuideActions();
  const [km, setKm] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const yesNo = ['Sim', 'Não'];
  const fuel = ['Cheio', '3/4', '1/2', '1/4'];
  const questions: { key: string; label: string; opts: string[] }[] = kind === 'pickup'
    ? [{ key: 'damage', label: 'Danos', opts: ['Sem danos novos', 'Há danos novos'] }, { key: 'fuel', label: 'Depósito ou carga', opts: fuel }]
    : [
      { key: 'exterior', label: 'Exterior lavado', opts: yesNo },
      { key: 'interior', label: 'Interior limpo e aspirado', opts: yesNo },
      { key: 'fuel', label: 'Depósito ou carga', opts: fuel },
      { key: 'keys', label: 'Chaves no local certo', opts: yesNo },
      { key: 'damage', label: 'Danos', opts: ['Sem danos novos', 'Há danos novos'] },
    ];
  const kmNum = /^\d{1,7}$/.test(km.trim()) ? Number(km.trim()) : null;
  const cant = uploading || actions.saveVehicleLog.isPending || kmNum == null || questions.some(q => !answers[q.key]);

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const paths: string[] = [];
      for (const f of Array.from(files)) paths.push(await uploadGuidePhoto(userId, service.id, f));
      setPhotos(p => [...p, ...paths]);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Não foi possível guardar. Tenta outra vez.'));
    } finally { setUploading(false); }
  };
  const save = () => {
    if (kmNum == null) return;
    if (kind === 'return' && pickupKm != null && kmNum < pickupKm) {
      setError(t('Confirma os quilómetros: a entrega não pode ter menos do que o levantamento.'));
      return;
    }
    setError('');
    actions.saveVehicleLog.mutate(
      { serviceId: service.id, kind, km: kmNum, damage: answers.damage ?? null, fuel: answers.fuel ?? null,
        interior: answers.interior ?? null, exterior: answers.exterior ?? null, keys: answers.keys ?? null, photos },
      { onSuccess: onClose, onError: e => setError(e instanceof Error ? e.message : t('Não foi possível guardar. Tenta outra vez.')) },
    );
  };
  const where = kind === 'pickup'
    ? [service.vehicle, service.vehicle_pickup_time, service.vehicle_pickup_place].filter(Boolean).join(' · ')
    : [service.vehicle, service.vehicle_return_place].filter(Boolean).join(' · ');

  return (
    <BottomSheet title={t(kind === 'pickup' ? 'Levantamento da viatura' : 'Entrega e limpeza da viatura')} closeLabel={t('Fechar')} onClose={onClose}>
      {where && <span className="flex-none text-guide-muted">{where}</span>}
      <label className="flex flex-none flex-col gap-1.5 font-semibold">
        {t('Quilómetros no painel')}
        <input className={cn(fieldCls, 'text-xl font-bold')} inputMode="numeric" value={km} onChange={e => setKm(e.target.value)}
          placeholder={pickupKm != null ? String(pickupKm) : ''} />
      </label>
      {questions.map(q => (
        <div key={q.key} className="flex flex-none flex-col gap-1.5" role="group" aria-label={t(q.label)}>
          <span className="font-semibold">{t(q.label)}</span>
          <div className="flex gap-[5px]">
            {q.opts.map(o => {
              const on = answers[q.key] === o;
              return (
                <button key={o} type="button" aria-pressed={on} onClick={() => setAnswers(a => ({ ...a, [q.key]: o }))}
                  className={cn('min-h-[48px] flex-1 rounded-[10px] px-1 text-sm font-bold', on ? 'bg-guide text-white' : 'bg-guide-soft text-guide')}>
                  {t(o)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <label className={cn(btnS, 'relative flex flex-none cursor-pointer items-center justify-center gap-2')}>
        {uploading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
        {photos.length > 0 ? `${photos.length} ${t(photos.length === 1 ? 'foto anexada' : 'fotos anexadas')}`
          : t(kind === 'pickup' ? 'Fotografar a viatura' : 'Fotografar interior e exterior')}
        <input className="sr-only" type="file" accept="image/*" multiple disabled={uploading} onChange={e => void addPhotos(e.target.files)} />
      </label>
      {error && <p role="alert" className="m-0 flex-none rounded-xl bg-guide-note px-3.5 py-2.5">{error}</p>}
      <button type="button" className={cn(btnP, 'min-h-[54px] flex-none')} disabled={cant} onClick={save}>
        {t(kind === 'pickup' ? 'Confirmar levantamento' : 'Confirmar entrega e limpeza')}
      </button>
    </BottomSheet>
  );
}
