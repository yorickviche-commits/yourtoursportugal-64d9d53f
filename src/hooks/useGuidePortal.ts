import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { GuideLang } from '@/lib/guide/i18n';
import type { GuideService } from '@/lib/guide/logic';

const rpc = async <T,>(name: string, args?: Record<string, unknown>): Promise<T> => {
  const { data, error } = await (supabase.rpc as any)(name, args);
  if (error) throw new Error(error.message);
  return data as T;
};

export interface GuideIdentity {
  email: string | null;
  has_role: boolean;
  guide: { name: string; language: GuideLang; billing: string } | null;
}
export interface GuidePortalData {
  today: string;
  guide: { name: string; language: GuideLang; billing: string };
  services: GuideService[];
}

/** Quem está a entrar: liga a conta Google ao guia no primeiro login. */
export function useGuideIdentity() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['guide_whoami', user?.id],
    enabled: !!user,
    retry: 1,
    queryFn: () => rpc<GuideIdentity>('guide_whoami'),
  });
}

/** Serviços do guia (só os dele e com OK dado), tal como o servidor os entrega. */
export function useGuideData(enabled: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['guide_portal', user?.id],
    enabled: enabled && !!user,
    refetchOnWindowFocus: true,
    queryFn: () => rpc<GuidePortalData>('guide_portal_data'),
  });
}

/** Reduz a foto no telemóvel antes de a enviar (lado maior 1600 px). */
async function shrinkPhoto(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', 0.82));
    return blob ?? file;
  } catch {
    return file;
  }
}

/** Guarda a foto na pasta privada do próprio guia e devolve o caminho. */
export async function uploadGuidePhoto(userId: string, serviceId: string, file: File): Promise<string> {
  const blob = await shrinkPhoto(file);
  const ext = blob === file ? (file.name.split('.').pop() || 'jpg').toLowerCase() : 'jpg';
  const path = `${userId}/${serviceId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('guide-files').upload(path, blob, { contentType: blob.type || 'image/jpeg' });
  if (error) throw new Error(error.message);
  return path;
}

/** Ligação temporária (5 min) para ver uma foto privada. */
export async function guidePhotoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('guide-files').createSignedUrl(path, 300);
  if (error || !data?.signedUrl) throw new Error(error?.message || 'Foto indisponível');
  return data.signedUrl;
}

export interface EntryInput {
  serviceId: string; entryId?: string | null; kind: 'expense' | 'receipt'; category: string | null;
  description: string; amountCents: number; photoPath: string | null;
}
export interface VehicleLogInput {
  serviceId: string; kind: 'pickup' | 'return'; km: number; damage: string | null; fuel: string | null;
  interior: string | null; exterior: string | null; keys: string | null; photos: string[];
}

export function useGuideActions() {
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: ['guide_portal'] });
  return {
    clock: useMutation({
      mutationFn: (v: { serviceId: string; kind: 'out' | 'in' }) => rpc('guide_clock', { p_service: v.serviceId, p_kind: v.kind }),
      onSuccess: done,
    }),
    ackChanges: useMutation({ mutationFn: (serviceId: string) => rpc('guide_ack_changes', { p_service: serviceId }), onSuccess: done }),
    saveEntry: useMutation({
      mutationFn: (v: EntryInput) => rpc<{ id: string; ops_effect: unknown }>('guide_save_entry', {
        p_service: v.serviceId, p_entry: v.entryId ?? null, p_kind: v.kind, p_category: v.category, p_description: v.description,
        p_amount_cents: v.amountCents, p_photo_path: v.photoPath, p_doc_number: null, p_nif: null, p_entry_date: null,
      }),
      onSuccess: done,
    }),
    deleteEntry: useMutation({ mutationFn: (entryId: string) => rpc('guide_delete_entry', { p_entry: entryId }), onSuccess: done }),
    saveVehicleLog: useMutation({
      mutationFn: (v: VehicleLogInput) => rpc('guide_save_vehicle_log', {
        p_service: v.serviceId, p_kind: v.kind, p_km: v.km, p_damage: v.damage, p_fuel: v.fuel,
        p_interior: v.interior, p_exterior: v.exterior, p_keys: v.keys, p_photos: v.photos,
      }),
      onSuccess: done,
    }),
    setLanguage: useMutation({ mutationFn: (lang: GuideLang) => rpc('guide_set_language', { p_language: lang }) }),
  };
}
