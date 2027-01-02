import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { monthName, monthShort, monthTitle, shortDate, tr, WEEKDAYS, type GuideLang } from '@/lib/guide/i18n';
import {
  closedInMonth, formatEur, matchesSearch, monthTotals, nextStep, pastServices, serviceTotals, upcomingServices,
  type GuideService, type NextStep,
} from '@/lib/guide/logic';
import { fieldCls } from './GuideUi';

interface Common {
  lang: GuideLang;
  today: string;
  services: GuideService[];
  onOpen: (id: string) => void;
}

export const stepLabel = (lang: GuideLang, step: NextStep) =>
  step === 'vehicle_pickup' ? tr(lang, 'Levantar viatura')
    : step === 'out' ? tr(lang, 'Dar saída com o grupo')
    : step === 'in' ? tr(lang, 'Dar chegada: grupo entregue')
    : step === 'vehicle_return' ? tr(lang, 'Entregar viatura') : '';

const shiftMonth = (ym: string, by: number) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

function MonthNav({ lang, ym, onMonth, title }: { lang: GuideLang; ym: string; onMonth: (ym: string) => void; title: string }) {
  const arrow = 'flex h-11 w-11 items-center justify-center rounded-[10px] bg-guide-soft text-guide';
  return (
    <div className="flex flex-none items-center justify-between gap-2">
      <button type="button" className={arrow} aria-label={tr(lang, 'Mês anterior')} onClick={() => onMonth(shiftMonth(ym, -1))}><ChevronLeft className="h-5 w-5" /></button>
      <strong className="text-xl">{title}</strong>
      <button type="button" className={arrow} aria-label={tr(lang, 'Mês seguinte')} onClick={() => onMonth(shiftMonth(ym, 1))}><ChevronRight className="h-5 w-5" /></button>
    </div>
  );
}

export function GuideDashboard({ lang, today, services, onOpen, onStep, onTab, busy }: Common & {
  onStep: (s: GuideService, step: NextStep) => void; onTab: (tab: string) => void; busy: boolean;
}) {
  const t = (s: string) => tr(lang, s);
  const upcoming = upcomingServices(services, today);
  const next = upcoming[0];
  const changed = upcoming.find(s => s.pending_changes.length > 0);
  const step = next ? nextStep(next, today) : null;
  const ym = today.slice(0, 7);
  const month = Number(ym.slice(5));
  const inMonth = services.filter(s => (s.date ?? '').startsWith(ym)).length;
  const balance = monthTotals(services, ym).balance;

  return (
    <>
      {changed && (
        <button type="button" onClick={() => onOpen(changed.id)} className="min-h-[48px] flex-none rounded-xl bg-guide-warn px-3.5 py-3 text-left">
          <strong>{changed.title || t('Serviço')}</strong> {t('foi alterado pela equipa. Toca para ver.')}
        </button>
      )}
      {next ? (
        <>
          <button type="button" onClick={() => onOpen(next.id)} className="flex-none rounded-2xl bg-guide px-[18px] py-4 text-left leading-[1.3] text-white">
            <span>{t('Próximo serviço')}</span>
            <strong className="my-0.5 block text-[30px] leading-[1.15]">
              {next.date === today ? t('Hoje') : shortDate(lang, next.date)}{next.pickup_time ? ` · ${next.pickup_time}` : ''}
            </strong>
            <strong className="block text-[17px]">{next.title || t('Serviço')}</strong>
            <span>{next.pickup_location}</span>
          </button>
          {step && (
            <button type="button" disabled={busy} onClick={() => onStep(next, step)}
              className="min-h-[64px] w-full flex-none rounded-[14px] bg-guide-amber text-[19px] font-extrabold text-guide-ink disabled:opacity-60">
              {stepLabel(lang, step)}
            </button>
          )}
        </>
      ) : (
        <div className="flex-none rounded-2xl bg-guide-soft px-[18px] py-4">
          <strong>{t('Sem serviços marcados')}</strong><br />{t('Quando a equipa te confirmar um, aparece aqui.')}
        </div>
      )}
      <div className="grid flex-none grid-cols-2 gap-2.5">
        <button type="button" onClick={() => onTab('list')} className="rounded-[14px] bg-guide-soft px-3.5 py-3 text-left leading-tight">
          <span className="text-sm text-guide-muted">{t('Serviços em')} {monthName(lang, month)}</span>
          <strong className="block whitespace-nowrap text-[27px] leading-[1.2]">{inMonth}</strong>
        </button>
        <button type="button" onClick={() => onTab('acc')} className="rounded-[14px] bg-guide-soft px-3.5 py-3 text-left leading-tight">
          <span className="text-sm text-guide-muted">{t(balance < 0 ? 'Saldo a devolver' : 'Saldo a receber')}</span>
          <strong className="block whitespace-nowrap text-[27px] leading-[1.2]">{formatEur(Math.abs(balance))}</strong>
        </button>
      </div>
    </>
  );
}

export function GuideList({ lang, today, services, onOpen, past, onPast, q, onQ }: Common & {
  past: boolean; onPast: (v: boolean) => void; q: string; onQ: (v: string) => void;
}) {
  const t = (s: string) => tr(lang, s);
  const list = past ? pastServices(services, today).filter(s => matchesSearch(s, q)) : upcomingServices(services, today);
  const seg = (on: boolean) => cn('min-h-[44px] rounded-[10px] font-bold', on ? 'bg-guide text-white' : 'bg-guide-soft text-guide');
  return (
    <>
      <div className="grid flex-none grid-cols-2 gap-1.5">
        <button type="button" onClick={() => onPast(false)} aria-pressed={!past} className={seg(!past)}>{t('Próximos')}</button>
        <button type="button" onClick={() => onPast(true)} aria-pressed={past} className={seg(past)}>{t('Passados')}</button>
      </div>
      {past && (
        <input className={cn(fieldCls, 'flex-none')} value={q} onChange={e => onQ(e.target.value)}
          placeholder={t('Procurar por tour, cliente ou YT')} aria-label={t('Procurar serviços passados')} />
      )}
      {list.map(s => (
        <button key={s.id} type="button" onClick={() => onOpen(s.id)} className="flex flex-none items-center gap-3.5 rounded-[14px] bg-guide-soft p-3.5 text-left">
          <span className="w-[50px] text-center leading-[1.1]">
            <strong className="block text-[26px]">{s.date ? Number(s.date.slice(8)) : '–'}</strong>
            {s.date ? monthShort(lang, Number(s.date.slice(5, 7))) : ''}
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-[17px] leading-tight">{s.title || t('Serviço')}</strong>
            <span className="text-guide-muted">
              {s.pending_changes.length > 0 ? t('Alterado pela equipa, toca para ver')
                : [s.pickup_time, s.client, s.ref].filter(Boolean).join(' · ')}
            </span>
          </span>
        </button>
      ))}
      {list.length === 0 && (
        <p className="my-5 text-center text-guide-muted">{past ? t('Nenhum serviço passado encontrado.') : t('Sem serviços marcados')}</p>
      )}
    </>
  );
}

export function GuideCalendar({ lang, today, services, onOpen, ym, onMonth }: Common & { ym: string; onMonth: (ym: string) => void }) {
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const blanks = (first.getUTCDay() + 6) % 7; // semana começa à segunda
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map<string, GuideService>();
  services.forEach(s => { if (s.date && !byDay.has(s.date)) byDay.set(s.date, s); });
  return (
    <>
      <MonthNav lang={lang} ym={ym} onMonth={onMonth} title={monthTitle(lang, y, m)} />
      <div className="grid flex-none grid-cols-7 gap-1 text-center">
        {WEEKDAYS[lang].map((w, i) => <span key={i} className="text-[13px] text-guide-muted">{w}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const iso = `${ym}-${String(i + 1).padStart(2, '0')}`;
          const s = byDay.get(iso);
          return (
            <button key={iso} type="button" disabled={!s} onClick={() => s && onOpen(s.id)}
              aria-label={s ? `${i + 1} ${monthName(lang, m)}: ${s.title || tr(lang, 'Serviço')}` : `${i + 1} ${monthName(lang, m)}`}
              className={cn('h-[46px] rounded-[10px] p-0', s ? 'bg-guide font-extrabold text-white' : 'bg-transparent text-guide-ink',
                iso === today && !s && 'ring-1 ring-guide-line')}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="m-0 text-guide-muted">{tr(lang, 'Dias a azul têm serviço. Toca para abrir.')}</p>
    </>
  );
}

export function GuideAccounts({ lang, services, onOpen, ym, onMonth }: Common & { ym: string; onMonth: (ym: string) => void }) {
  const t = (s: string) => tr(lang, s);
  const month = Number(ym.slice(5));
  const tot = monthTotals(services, ym);
  const rows = closedInMonth(services, ym);
  return (
    <>
      <MonthNav lang={lang} ym={ym} onMonth={onMonth} title={monthTitle(lang, Number(ym.slice(0, 4)), month)} />
      <div className="flex-none rounded-2xl bg-guide p-[18px] text-white">
        <span>{t('Saldo de')} {monthName(lang, month)}</span>
        <strong className="block text-[38px] leading-[1.15]">{formatEur(Math.abs(tot.balance))}</strong>
        <span>{t(tot.balance < 0 ? 'Saldo a devolver' : 'Saldo a receber')}</span>
      </div>
      <div className="grid flex-none grid-cols-[1fr_auto] gap-x-3 gap-y-2">
        <span>{t('Honorários')}</span><strong className="text-right">{formatEur(tot.fee)}</strong>
        <span>{t('Despesas pagas por ti')}</span><strong className="text-right">{formatEur(tot.expenses)}</strong>
        <span>{t('MB Way já recebido')}</span><strong className="text-right">{formatEur(-tot.mbway)}</strong>
        <span>{t('Recebido de clientes')}</span><strong className="text-right">{formatEur(-tot.received)}</strong>
      </div>
      <strong className="mt-1.5 text-[17px]">{t('Por serviço fechado')}</strong>
      {rows.map(s => (
        <button key={s.id} type="button" onClick={() => onOpen(s.id)}
          className="flex min-h-[52px] flex-none justify-between gap-3 border-t border-guide-line bg-white py-3 text-left">
          <span>{shortDate(lang, s.date)} · {s.title || t('Serviço')}</span>
          <strong className="whitespace-nowrap">{formatEur(serviceTotals(s).balance)}</strong>
        </button>
      ))}
      {rows.length === 0 && <p className="m-0 text-guide-muted">{t('Ainda sem serviços fechados este mês.')}</p>}
    </>
  );
}
