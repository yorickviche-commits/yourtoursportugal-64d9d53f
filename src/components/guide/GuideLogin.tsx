import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { lovable } from '@/integrations/lovable/index';
import { GUIDE_LOGIN_KEY, getAuthCallbackUrl, storeAuthRedirect } from '@/lib/authRedirect';
import { tr, type GuideLang } from '@/lib/guide/i18n';
import logoAsset from '@/assets/your-tours-logo.png.asset.json';
import heroAsset from '@/assets/guide-login-douro.jpg.asset.json';
import { GoogleG, LangToggle } from './GuideUi';

interface Props {
  lang: GuideLang;
  onLang: (l: GuideLang) => void;
  /** true = mostrar "Conta não reconhecida"; email quando se sabe qual foi a conta. */
  denied: boolean;
  deniedEmail?: string | null;
  /** Há sessão aberta com uma conta que não é de guia. */
  signedIn?: boolean;
  hasRole?: boolean;
  onSignOut?: () => Promise<void> | void;
  onRecognised: () => void;
}

export default function GuideLogin({ lang, onLang, denied, deniedEmail, signedIn, hasRole, onSignOut, onRecognised }: Props) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = (s: string) => tr(lang, s);

  const google = async () => {
    setBusy(true);
    setFailed(false);
    if (signedIn) await onSignOut?.();
    storeAuthRedirect('/guia');
    sessionStorage.setItem(GUIDE_LOGIN_KEY, '1');
    const result = await lovable.auth.signInWithOAuth('google', {
      redirect_uri: getAuthCallbackUrl(),
      extraParams: { prompt: 'select_account' },
    });
    if (result.error) {
      sessionStorage.removeItem(GUIDE_LOGIN_KEY);
      setBusy(false);
      setFailed(true);
      return;
    }
    if (result.redirected) return;
    sessionStorage.removeItem(GUIDE_LOGIN_KEY);
    setBusy(false);
    onRecognised();
  };

  const showDenied = denied || failed;

  return (
    <div className="flex flex-1 flex-col justify-center gap-[18px] p-7">
      <div className="flex items-center justify-between gap-3">
        <img src={logoAsset.url} alt="Your Tours Portugal" className="h-16 w-auto" />
        <LangToggle lang={lang} onChange={onLang} />
      </div>
      <img src={heroAsset.url} alt={t('Esplanada sobre o rio Douro')} className="h-[170px] w-full rounded-[18px] object-cover" />
      <div>
        <h1 className="m-0 text-[28px] font-extrabold leading-[1.1]">{t('Os teus serviços com a Your Tours')}</h1>
        <p className="mt-2 text-guide-muted">{t('Entra com a conta Google que deste à equipa.')}</p>
      </div>
      {showDenied && (
        <p role="alert" className="m-0 rounded-xl bg-guide-note px-3.5 py-3">
          <strong>{t('Conta não reconhecida.')}</strong>{' '}
          {deniedEmail
            ? <><span className="break-all">{deniedEmail}</span> {t('não está na lista de guias. Pede à equipa para confirmar o teu email.')}</>
            : t('Pede à equipa para confirmar o teu email.')}
        </p>
      )}
      <button type="button" onClick={google} disabled={busy}
        className="flex min-h-[52px] items-center justify-center rounded-xl border border-[#747775] bg-white px-3 text-sm font-semibold text-[#1F1F1F] disabled:opacity-60">
        {busy ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : <GoogleG />}
        <span className="ml-2.5">{t('Continuar com o Google')}</span>
      </button>
      {signedIn && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <button type="button" onClick={() => void onSignOut?.()} className="min-h-[44px] font-semibold text-guide">{t('Sair')}</button>
          {hasRole && <Link to="/leads" className="font-semibold text-guide">{t('Abrir o TCC')}</Link>}
        </div>
      )}
    </div>
  );
}
