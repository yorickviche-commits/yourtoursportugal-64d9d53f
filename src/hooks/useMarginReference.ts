import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { MARGIN_TARGET_KEYS, marginTargetsFrom } from '@/lib/marginReference';

export const MARGIN_REFERENCE_QUERY_KEY = ['margin-targets'];

/** Per-category markup targets; falls back to defaults if unavailable. */
export function useMarginTargets() {
  return useQuery({
    queryKey: MARGIN_REFERENCE_QUERY_KEY,
    queryFn: async () => {
      const { data } = await supabase.from('system_settings').select('key, value')
        .eq('category', 'operations').in('key', Object.values(MARGIN_TARGET_KEYS));
      return marginTargetsFrom(data);
    },
    staleTime: 60_000,
  });
}
