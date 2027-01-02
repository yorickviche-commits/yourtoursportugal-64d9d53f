// Central registry of pages/menus that can be permissioned per role.
// Keys are stored in the `permissions` table as `page:<slug>`.

export type PageKey =
  | 'workbench'
  | 'admin_sync'
  | 'dashboard'
  | 'leads'
  | 'trips'
  | 'ops'
  | 'proposals'
  | 'payments'
  | 'crm'
  | 'comercial_matriz'
  | 'comercial_suppliers'
  | 'guides'
  | 'partners'
  | 'catalog'
  | 'products'
  | 'mapas'
  | 'profile'
  | 'admin_users'
  | 'admin_permissions'
  | 'admin_settings'
  | 'admin_integrations'
  | 'admin_logs'
  | 'admin_regions'
  | 'admin_consumo'
  | 'agents'
  | 'my_feedback'
  | 'admin_feedback'
  | 'reports'
  | 'yt_brain';


export interface PageDef {
  key: PageKey;
  label: string;
  path: string;      // top-level route prefix
  group: 'Visão Geral' | 'Dep. Reservas' | 'Comercial' | 'Administração' | 'AI Agents';
}

export const PAGES: PageDef[] = [
  { key: 'workbench', label: 'YT Cockpit', path: '/cockpit', group: 'Visão Geral' },
  { key: 'dashboard',           label: 'Dashboard',            path: '/dashboard',            group: 'Visão Geral' },
  { key: 'reports',             label: 'Relatórios',           path: '/reports',              group: 'Visão Geral' },
  { key: 'leads',               label: 'Leads & Files',        path: '/leads',                group: 'Dep. Reservas' },
  { key: 'trips',               label: 'Bookings & Reservas',  path: '/trips',                group: 'Dep. Reservas' },
  { key: 'ops',                 label: 'Ops Wizard',           path: '/ops',                  group: 'Dep. Reservas' },
  { key: 'proposals',           label: 'Propostas',            path: '/proposals',            group: 'Dep. Reservas' },
  { key: 'payments',            label: 'Pagamentos',           path: '/payments',             group: 'Dep. Reservas' },
  { key: 'crm',                 label: 'CRM / Comunicação',    path: '/crm',                  group: 'Dep. Reservas' },
  { key: 'comercial_matriz',    label: 'Matriz FSE',           path: '/comercial/matriz',     group: 'Comercial' },
  { key: 'comercial_suppliers', label: 'Fornecedores',         path: '/comercial/suppliers',  group: 'Comercial' },
  { key: 'guides',              label: 'Guias externos',       path: '/guias',                group: 'Comercial' },
  { key: 'catalog',              label: 'Catálogo Magpie',      path: '/catalog',              group: 'Comercial' },
  { key: 'products',             label: 'Catálogo de Produtos', path: '/products',             group: 'Comercial' },
  { key: 'mapas',               label: 'Mapas',                path: '/mapas',                group: 'Comercial' },
  { key: 'partners',            label: 'Parceiros B2B',        path: '/partners',             group: 'Comercial' },
  { key: 'profile',             label: 'O Meu Perfil',         path: '/profile',              group: 'Visão Geral' },
  { key: 'my_feedback',         label: 'Os Meus Reportes',     path: '/my-feedback',          group: 'Visão Geral' },
  { key: 'admin_feedback',      label: 'Feedback da Plataforma', path: '/admin/feedback',     group: 'Administração' },
  { key: 'admin_users',         label: 'Utilizadores',         path: '/admin/users',          group: 'Administração' },
  { key: 'admin_permissions',   label: 'Permissões',           path: '/admin/permissions',    group: 'Administração' },
  { key: 'admin_settings',      label: 'Configurações',        path: '/admin/settings',       group: 'Administração' },
  { key: 'admin_integrations',  label: 'Integrações',          path: '/admin/integrations',   group: 'Administração' },
  { key: 'admin_sync',          label: 'Sincronização',        path: '/admin/sync',           group: 'Administração' },
  { key: 'admin_regions',       label: 'Regiões',              path: '/admin/regions',        group: 'Administração' },
  { key: 'admin_logs',          label: 'Logs',                 path: '/admin/logs',           group: 'Administração' },
  { key: 'admin_consumo',       label: 'Consumo AI',           path: '/admin/consumo',        group: 'Administração' },
  { key: 'yt_brain',            label: 'YT Brain',             path: '/yt-brain',             group: 'Administração' },
  { key: 'agents',              label: 'Spark · Agents',       path: '/agents',               group: 'AI Agents' },
];

export const permKey = (key: PageKey) => `page:${key}`;

// Given the current pathname, resolve which PageKey it belongs to (longest-match prefix).
export function resolvePageKey(pathname: string): PageKey | null {
  const match = [...PAGES]
    .sort((a, b) => b.path.length - a.path.length)
    .find(p => pathname === p.path || pathname.startsWith(p.path + '/'));
  return match ? match.key : null;
}
