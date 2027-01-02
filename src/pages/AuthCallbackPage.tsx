import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { consumeAuthRedirect, GUIDE_LOGIN_KEY } from '@/lib/authRedirect';
import BrandLogo from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const AUTH_TIMEOUT_MS = 12_000;

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let completed = false;
    // Entrada pelo Portal do Guia: qualquer falha volta ao portal com a mensagem de conta não reconhecida.
    const fromGuide = sessionStorage.getItem(GUIDE_LOGIN_KEY) === '1';
    const failGuide = () => {
      completed = true;
      sessionStorage.removeItem(GUIDE_LOGIN_KEY);
      void supabase.auth.signOut();
      navigate('/guia?denied=1', { replace: true });
    };
    const returned = new URLSearchParams(window.location.search + '&' + window.location.hash.replace(/^#/, ''));
    if (fromGuide && (returned.get('error') || returned.get('error_description'))) {
      failGuide();
      return;
    }

    const finish = async () => {
      if (completed) return;

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (!active || completed) return;
      if (sessionError) {
        setError('Não foi possível recuperar a sessão Google. Tenta novamente.');
        return;
      }
      if (!sessionData.session) return;

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!active || completed) return;
      if (userError || !userData.user) {
        setError('A sessão Google não pôde ser validada. Tenta novamente.');
        return;
      }

      completed = true;

      // Conta sem papel (guia externo): vai sempre para o Portal do Guia, sem /setup-account.
      const { data: roleRows, error: roleError } = await supabase.from('user_roles').select('role').eq('user_id', userData.user.id).limit(1);
      if (!active) return;
      if (!roleError && (roleRows ?? []).length === 0) {
        sessionStorage.removeItem(GUIDE_LOGIN_KEY);
        navigate('/guia', { replace: true });
        return;
      }
      sessionStorage.removeItem(GUIDE_LOGIN_KEY);

      // Novas contas (perfil sem onboarding concluído) passam pelo setup antes de /leads.
      let onboarded = false;
      for (let attempt = 0; attempt < 5; attempt++) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('onboarding_completed_at')
          .eq('id', userData.user.id)
          .maybeSingle();
        if (prof) {
          onboarded = !!prof.onboarding_completed_at;
          break;
        }
        await new Promise((r) => window.setTimeout(r, 400));
      }
      if (!active) return;

      navigate(onboarded ? consumeAuthRedirect() : '/setup-account', { replace: true });

    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        window.setTimeout(() => void finish(), 0);
      }
    });

    void finish();
    const timeout = window.setTimeout(() => {
      if (active && !completed && fromGuide) { failGuide(); return; }
      if (active && !completed) {
        setError('O Google concluiu o acesso, mas a sessão não chegou à aplicação. Tenta novamente.');
      }
    }, AUTH_TIMEOUT_MS);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <BrandLogo className="justify-center" imageClassName="h-16 w-16" />
        {error ? (
          <>
            <Alert variant="destructive" className="text-left">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Não foi possível concluir o acesso</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button onClick={() => navigate('/login', { replace: true })}>Voltar ao login</Button>
          </>
        ) : (
          <div className="space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
            <h1 className="text-lg font-semibold text-foreground">A concluir o acesso Google…</h1>
          </div>
        )}
      </div>
    </main>
  );
};

export default AuthCallbackPage;