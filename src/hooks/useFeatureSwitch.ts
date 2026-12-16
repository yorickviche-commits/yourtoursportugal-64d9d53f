import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { loadSwitch, type SwitchKey } from '@/lib/featureSwitches';

/** True only when the switch row exists and is on; loading or errors count as off. */
export function useFeatureSwitch(key: SwitchKey) {
  const { data } = useQuery({ queryKey: ['feature-switch', key], queryFn: () => loadSwitch(supabase, key), staleTime: 60_000 });
  return data === true;
}
