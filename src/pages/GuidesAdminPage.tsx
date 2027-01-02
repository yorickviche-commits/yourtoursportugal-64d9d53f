import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import AppLayout from '@/components/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';

const db = supabase as any;
interface Guide { id: string; name: string; email: string; phone: string | null; language: string; billing: string; active: boolean; user_id: string | null }
const BILLING: Record<string, string> = { service: 'Por serviço', fortnight: 'Quinzenal', month: 'Mensal' };
const BLANK = { id: '', name: '', email: '', phone: '', language: 'pt', billing: 'service', active: true };

/** Guias externos: quem pode entrar no Portal do Guia (/guia) com a conta Google. */
export default function GuidesAdminPage() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState<typeof BLANK | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: guides = [], isLoading, error } = useQuery({
    queryKey: ['guides_admin'],
    queryFn: async () => {
      const { data, error } = await db.from('guides').select('*').order('name');
      if (error) throw error;
      return (data || []) as Guide[];
    },
  });

  const save = async () => {
    if (!edit) return;
    const name = edit.name.trim(); const email = edit.email.trim().toLowerCase();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('Preenche o nome e um email válido'); return; }
    const payload = { name, email, phone: edit.phone.trim() || null, language: edit.language, billing: edit.billing, active: edit.active };
    setSaving(true);
    const { error } = edit.id ? await db.from('guides').update(payload).eq('id', edit.id) : await db.from('guides').insert(payload);
    setSaving(false);
    if (error) { toast.error(error.code === '23505' ? 'Já existe um guia com este email' : error.message); return; }
    toast.success(edit.id ? 'Guia atualizado' : 'Guia criado');
    setEdit(null);
    qc.invalidateQueries({ queryKey: ['guides_admin'] });
    qc.invalidateQueries({ queryKey: ['guides_list'] });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold">Guias externos</h1>
            <p className="text-xs text-muted-foreground">
              Cada guia entra no Portal do Guia (<code>/guia</code>) com a conta Google deste email. Um guia nunca tem acesso ao TCC.
            </p>
          </div>
          <Button size="sm" onClick={() => setEdit({ ...BLANK })}><Plus className="mr-1 h-4 w-4" />Novo guia</Button>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">A carregar…</p>}
        {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
        {!isLoading && !error && guides.length === 0 && <p className="text-sm text-muted-foreground">Ainda não há guias. Cria o primeiro.</p>}

        <div className="space-y-2">
          {guides.map(g => (
            <button key={g.id} type="button" onClick={() => setEdit({ id: g.id, name: g.name, email: g.email, phone: g.phone ?? '', language: g.language, billing: g.billing, active: g.active })}
              className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border bg-card p-3 text-left hover:bg-muted/40">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{g.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{[g.email, g.phone].filter(Boolean).join(' · ')}</span>
              </span>
              <Badge variant="outline" className="text-[10px]">{g.language.toUpperCase()}</Badge>
              <Badge variant="outline" className="text-[10px]">{BILLING[g.billing] ?? g.billing}</Badge>
              <Badge variant={g.user_id ? 'secondary' : 'outline'} className="text-[10px]">{g.user_id ? 'Já entrou' : 'Ainda não entrou'}</Badge>
              <Badge variant={g.active ? 'default' : 'destructive'} className="text-[10px]">{g.active ? 'Ativo' : 'Inativo'}</Badge>
            </button>
          ))}
        </div>
      </div>

      <Dialog open={!!edit} onOpenChange={o => !o && setEdit(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{edit?.id ? 'Editar guia' : 'Novo guia'}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-3">
              <div className="space-y-1"><Label htmlFor="g-name">Nome</Label><Input id="g-name" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></div>
              <div className="space-y-1">
                <Label htmlFor="g-email">Email da conta Google</Label>
                <Input id="g-email" type="email" value={edit.email} onChange={e => setEdit({ ...edit, email: e.target.value })} />
                {edit.id && <p className="text-[11px] text-muted-foreground">Mudar o email desliga a conta que já tinha entrado.</p>}
              </div>
              <div className="space-y-1"><Label htmlFor="g-phone">Telefone</Label><Input id="g-phone" value={edit.phone} onChange={e => setEdit({ ...edit, phone: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Idioma</Label>
                  <Select value={edit.language} onValueChange={v => setEdit({ ...edit, language: v })}>
                    <SelectTrigger aria-label="Idioma"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="pt">Português</SelectItem><SelectItem value="en">English</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Faturação</Label>
                  <Select value={edit.billing} onValueChange={v => setEdit({ ...edit, billing: v })}>
                    <SelectTrigger aria-label="Faturação"><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(BILLING).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={edit.active} onCheckedChange={v => setEdit({ ...edit, active: v })} aria-label="Ativo" />
                Ativo (inativo deixa de conseguir entrar)
              </label>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEdit(null)}>Cancelar</Button>
            <Button onClick={save} disabled={saving}>Gravar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
