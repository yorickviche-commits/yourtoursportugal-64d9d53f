import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useGuideActions, useGuideData, useGuideIdentity } from '@/hooks/useGuidePortal';
import { tr, type GuideLang } from '@/lib/guide/i18n';
import type { GuideService, NextStep } from '@/lib/guide/logic';
import GuideLogin from '@/components/guide/GuideLogin';
import { GuideAccounts, GuideCalendar, GuideDashboard, GuideList } from '@/components/guide/GuideHome';
import GuideServiceDetail from '@/components/guide/GuideServiceDetail';
import { LangToggle } from '@/components/guide/GuideUi';

const LANG_KEY = 'guideLang';
const TABS = [['home', 'Início'], ['list', 'Serviços'], ['cal', 'Calendário'], ['acc', 'Contas']] as const;

const Shell = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-[100dvh] bg-guide-soft font-jakarta text-base text-guide-ink">
    <div className="mx-auto flex h-[100dvh] max-w-md flex-col bg-white">{children}</div>
  </div>
);

/** Portal do Guia: a única área aberta a contas sem papel. */
export default function GuidePortalPage() {
  const { user, loading, signOut } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const identity = useGuideIdentity();
  const guide = identity.data?.guide ?? null;
  const portal = useGuideData(!!guide);
  const actions = useGuideActions();
  const [lang, setLangState] = useState<GuideLang>(() => (localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'pt'));
  const adopted = useRef(false);
  const t = (s: string) => tr(lang, s);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Portal do Guia · Your Tours';
    return () => { document.title = prev; };
  }, []);

  // A escolha guardada na ficha do guia manda, uma vez por sessão.
  useEffect(() => {
    if (!guide || adopted.current) return;
    adopted.current = true;
    setLangState(guide.language);
    localStorage.setItem(LANG_KEY, guide.language);
  }, [guide]);

  const setLang = (l: GuideLang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
    if (guide) actions.setLanguage.mutate(l);
  };
  const setP = (patch: Record<string, string | null>, replace = false) =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => (v == null || v === '' ? next.delete(k) : next.set(k, v)));
      return next;
    }, { replace });
  const leave = async () => {
    await signOut();
    qc.removeQueries({ queryKey: ['guide_whoami'] });
    qc.removeQueries({ queryKey: ['guide_portal'] });
    adopted.current = false;
  };

  if (loading || (user && identity.isLoading)) {
    return <Shell><div className="flex flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-guide" aria-label={t('A carregar…')} /></div></Shell>;
  }
  if (!user || !guide) {
    return (
      <Shell>
        <GuideLogin lang={lang} onLang={setLang}
          denied={!!user || params.get('denied') === '1'} deniedEmail={user ? identity.data?.email ?? user.email : null}
          signedIn={!!user} hasRole={identity.data?.has_role} onSignOut={leave} onRecognised={() => void identity.refetch()} />
      </Shell>
    );
  }

  const data = portal.data;
  const services = data?.services ?? [];
  const today = data?.today ?? new Date().toISOString().slice(0, 10);
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab')! : 'home';
  const service = services.find(s => s.id === params.get('s')) ?? null;
  const ym = /^\d{4}-\d{2}$/.test(params.get('m') ?? '') ? params.get('m')! : today.slice(0, 7);
  const open = (id: string) => setP({ s: id, dt: null });
  const onStep = (s: GuideService, step: NextStep) => {
    if (step === 'out' || step === 'in') {
      actions.clock.mutate({ serviceId: s.id, kind: step }, { onError: e => toast.error(e instanceof Error ? e.message : t('Não foi possível guardar. Tenta outra vez.')) });
    } else open(s.id);
  };
  const head = service ? service.title || t('Serviço') : tab === 'home' ? guide.name : t(TABS.find(([k]) => k === tab)![1]);

  return (
    <Shell>
      <header className="flex flex-none items-center gap-2.5 bg-guide-dark px-[18px] pb-3.5 pt-[18px] text-white">
        {service && (
          <button type="button" onClick={() => setP({ s: null, dt: null })} aria-label={t('Voltar')}
            className="flex h-11 w-11 flex-none items-center justify-center rounded-[10px] bg-guide-tab text-white">
            <ChevronLeft className="h-[22px] w-[22px]" strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
        <strong className="min-w-0 flex-1 truncate text-[19px] leading-tight">{head}</strong>
        {!service && (
          <>
            <LangToggle lang={lang} onChange={setLang} dark />
            <button type="button" onClick={() => void leave()} className="min-h-[44px] font-semibold text-[#cfe1f4]">{t('Sair')}</button>
          </>
        )}
      </header>
      <main className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-[18px]">
        {portal.isLoading ? (
          <div className="flex flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-guide" aria-label={t('A carregar…')} /></div>
        ) : portal.isError ? (
          <p role="alert" className="m-0 rounded-xl bg-guide-note px-3.5 py-3">{(portal.error as Error).message}</p>
        ) : service ? (
          <GuideServiceDetail lang={lang} today={today} userId={user.id} service={service}
            tab={params.get('dt') === 'exp' ? 'exp' : 'prog'} onTab={v => setP({ dt: v === 'exp' ? 'exp' : null }, true)} />
        ) : tab === 'list' ? (
          <GuideList lang={lang} today={today} services={services} onOpen={open}
            past={params.get('past') === '1'} onPast={v => setP({ past: v ? '1' : null }, true)}
            q={params.get('q') ?? ''} onQ={v => setP({ q: v }, true)} />
        ) : tab === 'cal' ? (
          <GuideCalendar lang={lang} today={today} services={services} onOpen={open} ym={ym} onMonth={v => setP({ m: v }, true)} />
        ) : tab === 'acc' ? (
          <GuideAccounts lang={lang} today={today} services={services} onOpen={open} ym={ym} onMonth={v => setP({ m: v }, true)} />
        ) : (
          <GuideDashboard lang={lang} today={today} services={services} onOpen={open} onStep={onStep}
            onTab={v => setP({ tab: v })} busy={actions.clock.isPending} />
        )}
      </main>
      {!service && (
        <nav className="grid flex-none grid-cols-4 border-t border-guide-line text-sm">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" onClick={() => setP({ tab: k === 'home' ? null : k, m: null, past: null, q: null })} aria-pressed={tab === k}
              className={cn('min-h-[60px] font-bold', tab === k ? 'bg-guide-soft text-guide' : 'bg-white text-guide-muted')}>
              {t(label)}
            </button>
          ))}
        </nav>
      )}
    </Shell>
  );
}
