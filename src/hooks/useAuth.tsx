import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

type AppRole = 'super_admin' | 'admin' | 'sales_agent' | 'operations_agent' | 'finance' | 'b2b_manager' | 'viewer';

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  status: string;
  phone?: string | null;
  onboarding_completed_at?: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: AppRole[];
  /** Roles do enum + roles personalizados (códigos livres). */
  roleCodes: string[];
  onboardingCompleted: boolean;
  /** true quando o perfil já foi carregado (ou não há sessão). */
  profileLoaded: boolean;
  /** true quando os papéis já foram lidos (ou não há sessão). */
  rolesLoaded: boolean;
  /** Conta com sessão e sem nenhum papel (guia externo): só o Portal do Guia lhe fica aberto. */
  isRoleless: boolean;

  loading: boolean;
  isAdmin: boolean;
  hasRole: (role: AppRole) => boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [customRoles, setCustomRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [rolesLoaded, setRolesLoaded] = useState(false);
  const [rolesKnown, setRolesKnown] = useState(false);
  const rolesUserId = useRef<string | null>(null);
  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data as Profile | null);
    setProfileLoaded(true);
  };

  const fetchRoles = async (userId: string) => {
    if (rolesUserId.current !== userId) { rolesUserId.current = userId; setRolesLoaded(false); }
    let { data, error } = await supabase.from('user_roles').select('role').eq('user_id', userId);
    if (error) ({ data, error } = await supabase.from('user_roles').select('role').eq('user_id', userId));
    setRoles((data || []).map((r: any) => r.role as AppRole));
    // Uma leitura falhada não pode fazer uma conta interna parecer uma conta sem papel.
    setRolesKnown(!error);
    setRolesLoaded(true);

    const { data: custom } = await supabase
      .from('user_custom_roles' as any)
      .select('role_code')
      .eq('user_id', userId);
    setCustomRoles(((custom as any[]) || []).map(r => r.role_code as string));
  };

  const refreshProfile = async () => {
    if (user?.id) await fetchProfile(user.id);
  };

  useEffect(() => {
    let active = true;

    const applySession = (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        window.setTimeout(() => {
          if (!active) return;
          void fetchProfile(nextSession.user.id);
          void fetchRoles(nextSession.user.id);
        }, 0);
      } else {
        setProfile(null);
        setRoles([]);
        setProfileLoaded(true);
        rolesUserId.current = null;
        setRolesKnown(false);
        setRolesLoaded(true);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Initial hydration is owned by initializeAuth below. Ignoring this
        // duplicate event prevents a transient null session from redirecting
        // protected routes while OAuth storage is still being restored.
        if (event === 'INITIAL_SESSION') return;

        applySession(session);

        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          setLoading(false);
        }
      }
    );

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error || !data.session) {
        applySession(null);
        setLoading(false);
        return;
      }

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !userData.user) {
        applySession(null);
        setLoading(false);
        return;
      }

      applySession({ ...data.session, user: userData.user });
      setLoading(false);
    };

    void initializeAuth();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const isAdmin = roles.includes('super_admin') || roles.includes('admin');
  const hasRole = (role: AppRole) => roles.includes(role);
  const roleCodes = [...roles as string[], ...customRoles];
  const onboardingCompleted = !!profile?.onboarding_completed_at;
  const isRoleless = !!user && rolesLoaded && rolesKnown && roles.length === 0;

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setRoles([]);
    setCustomRoles([]);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, roles, roleCodes, onboardingCompleted, profileLoaded, rolesLoaded, isRoleless, loading, isAdmin, hasRole, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
