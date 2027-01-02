import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { tr, type GuideLang } from '@/lib/guide/i18n';

export const btnP = 'min-h-[48px] rounded-xl bg-guide px-4 font-bold text-white disabled:opacity-50';
export const btnS = 'min-h-[48px] rounded-xl bg-guide-soft px-4 font-bold text-guide disabled:opacity-50';
export const fieldCls = 'min-h-[48px] w-full rounded-[10px] border border-guide-line bg-white px-3 text-base text-guide-ink disabled:opacity-60';

/** Logótipo oficial do Google (decorativo). */
export const GoogleG = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" /><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" /><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" /><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" /></svg>
);

export function LangToggle({ lang, onChange, dark }: { lang: GuideLang; onChange: (l: GuideLang) => void; dark?: boolean }) {
  return (
    <div className="flex gap-1" role="group" aria-label={tr(lang, 'Idioma')}>
      {(['pt', 'en'] as const).map(l => {
        const on = l === lang;
        return (
          <button key={l} type="button" onClick={() => onChange(l)} aria-pressed={on}
            className={cn('min-h-[44px] min-w-[44px] rounded-[10px] font-extrabold',
              dark ? (on ? 'bg-white text-guide-dark' : 'bg-guide-tab text-white') : (on ? 'bg-guide text-white' : 'bg-guide-soft text-guide'))}>
            {l.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}

/** Folha que sobe do fundo do ecrã, como no protótipo. */
export function BottomSheet({ title, closeLabel, onClose, children }: { title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(7,29,56,.55)]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex max-h-full w-full max-w-md flex-col gap-3.5 overflow-y-auto rounded-t-[20px] bg-white px-[18px] py-5 font-jakarta text-guide-ink">
        <div className="flex items-center justify-between gap-3">
          <strong className="text-xl">{title}</strong>
          <button type="button" className={btnS} onClick={onClose}>{closeLabel}</button>
        </div>
        {children}
      </div>
    </div>
  );
}
