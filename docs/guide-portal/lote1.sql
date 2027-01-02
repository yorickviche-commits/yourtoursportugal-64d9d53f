-- Portal do Guia — Lote 1 (só acrescenta; nada é apagado nem renomeado)

-- 1) Contas sem papel -------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT _user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
$$;
REVOKE EXECUTE ON FUNCTION public.has_any_role(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_any_role(uuid) TO authenticated, service_role;

-- 2) Tabelas ----------------------------------------------------------------
CREATE TABLE public.guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND email <> ''),
  phone text,
  language text NOT NULL DEFAULT 'pt' CHECK (language IN ('pt','en')),
  billing text NOT NULL DEFAULT 'service' CHECK (billing IN ('service','fortnight','month')),
  active boolean NOT NULL DEFAULT true,
  user_id uuid UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guides TO authenticated, service_role;
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guides_internal_all" ON public.guides FOR ALL TO authenticated
  USING (public.is_internal_user(auth.uid())) WITH CHECK (public.is_internal_user(auth.uid()));

CREATE TABLE public.guide_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  guide_id uuid REFERENCES public.guides(id) ON DELETE SET NULL,
  service_date date,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','confirmed','in_progress','done')),
  ok_by uuid,
  ok_at timestamptz,
  title text,
  client_label text,
  programme jsonb NOT NULL DEFAULT '[]'::jsonb,
  pickup_time time,
  pickup_location text,
  expected_end time,
  duration text NOT NULL DEFAULT 'full' CHECK (duration IN ('full','half')),
  fee_cents integer NOT NULL DEFAULT 0 CHECK (fee_cents >= 0),
  mbway_cents integer NOT NULL DEFAULT 0 CHECK (mbway_cents >= 0),
  note text,
  vehicle_kind text NOT NULL DEFAULT 'none' CHECK (vehicle_kind IN ('company','own','none')),
  vehicle text,
  vehicle_pickup_time time,
  vehicle_pickup_place text,
  vehicle_return_place text,
  departed_at timestamptz,
  arrived_at timestamptz,
  is_test boolean NOT NULL DEFAULT false,
  pending_changes jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  UNIQUE (lead_id, day_number)
);
CREATE INDEX guide_services_guide_idx ON public.guide_services (guide_id, service_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guide_services TO authenticated, service_role;
ALTER TABLE public.guide_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guide_services_internal_all" ON public.guide_services FOR ALL TO authenticated
  USING (public.is_internal_user(auth.uid())) WITH CHECK (public.is_internal_user(auth.uid()));

CREATE TABLE public.guide_service_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES public.guide_services(id) ON DELETE CASCADE,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now(),
  field text NOT NULL,
  old_value text,
  new_value text
);
CREATE INDEX guide_service_history_service_idx ON public.guide_service_history (service_id, changed_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guide_service_history TO authenticated, service_role;
ALTER TABLE public.guide_service_history ENABLE ROW LEVEL SECURITY;
-- Só leitura para internos: as linhas são escritas pelos gatilhos e nunca alteradas.
CREATE POLICY "guide_service_history_internal_read" ON public.guide_service_history FOR SELECT TO authenticated
  USING (public.is_internal_user(auth.uid()));

CREATE TABLE public.guide_vehicle_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES public.guide_services(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('pickup','return')),
  logged_at timestamptz NOT NULL DEFAULT now(),
  km integer NOT NULL CHECK (km >= 0),
  damage text,
  fuel text,
  interior text,
  exterior text,
  keys text,
  photos text[] NOT NULL DEFAULT '{}',
  created_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (service_id, kind)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guide_vehicle_logs TO authenticated, service_role;
ALTER TABLE public.guide_vehicle_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guide_vehicle_logs_internal_all" ON public.guide_vehicle_logs FOR ALL TO authenticated
  USING (public.is_internal_user(auth.uid())) WITH CHECK (public.is_internal_user(auth.uid()));

CREATE TABLE public.guide_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES public.guide_services(id) ON DELETE CASCADE,
  guide_id uuid REFERENCES public.guides(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('expense','receipt')),
  category text,
  description text,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  photo_path text,
  doc_number text,
  entry_date date,
  nif text,
  checked_by uuid,
  checked_at timestamptz,
  operation_id uuid,
  ops_effect jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX guide_entries_service_idx ON public.guide_entries (service_id);
CREATE INDEX guide_entries_guide_idx ON public.guide_entries (guide_id);
CREATE INDEX guide_entries_operation_idx ON public.guide_entries (operation_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guide_entries TO authenticated, service_role;
ALTER TABLE public.guide_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guide_entries_internal_all" ON public.guide_entries FOR ALL TO authenticated
  USING (public.is_internal_user(auth.uid())) WITH CHECK (public.is_internal_user(auth.uid()));

-- 3) Gatilhos ---------------------------------------------------------------
CREATE FUNCTION public.guides_before() RETURNS trigger
LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.email := lower(btrim(NEW.email));
  NEW.updated_at := now();
  IF TG_OP = 'INSERT' THEN
    NEW.user_id := NULL;
    NEW.created_by := auth.uid();
  ELSIF NEW.email IS DISTINCT FROM OLD.email THEN
    NEW.user_id := NULL; -- outro email: a conta antiga deixa de estar ligada
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guides_before BEFORE INSERT OR UPDATE ON public.guides
  FOR EACH ROW EXECUTE FUNCTION public.guides_before();

CREATE FUNCTION public.guide_services_before() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  self boolean := coalesce(current_setting('guide.self', true), '') = '1';
  f text; o jsonb; n jsonb; chg jsonb := '[]'::jsonb; new_ok boolean := false;
  visible constant text[] := ARRAY['service_date','title','client_label','programme','pickup_time','pickup_location',
    'expected_end','duration','fee_cents','mbway_cents','note','vehicle_kind','vehicle','vehicle_pickup_time',
    'vehicle_pickup_place','vehicle_return_place'];
BEGIN
  NEW.updated_at := now();
  IF NOT self THEN NEW.updated_by := auth.uid(); END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.pending_changes := '[]'::jsonb;
    new_ok := NEW.ok_at IS NOT NULL;
  ELSE
    IF NEW.guide_id IS DISTINCT FROM OLD.guide_id AND NEW.ok_at IS NOT DISTINCT FROM OLD.ok_at THEN
      NEW.ok_at := NULL; -- reatribuir ou retirar o guia fecha o acesso até novo OK
    END IF;
    IF NEW.ok_at IS NULL THEN
      NEW.ok_by := NULL; NEW.pending_changes := '[]'::jsonb;
    ELSIF OLD.ok_at IS NULL OR NEW.guide_id IS DISTINCT FROM OLD.guide_id THEN
      new_ok := true;
    ELSE
      NEW.ok_at := OLD.ok_at; NEW.ok_by := OLD.ok_by;
      IF NOT self THEN
        o := to_jsonb(OLD); n := to_jsonb(NEW);
        FOREACH f IN ARRAY visible LOOP
          IF (o -> f) IS DISTINCT FROM (n -> f) THEN
            chg := chg || jsonb_build_object('field', f, 'old', o -> f, 'new', n -> f);
          END IF;
        END LOOP;
        NEW.pending_changes := coalesce(OLD.pending_changes, '[]'::jsonb) || chg;
      END IF;
    END IF;
  END IF;
  IF new_ok THEN
    IF auth.uid() IS NULL OR public.is_agent_user(auth.uid()) THEN
      RAISE EXCEPTION 'O OK ao guia só pode ser dado por uma pessoa da equipa';
    END IF;
    IF NEW.guide_id IS NULL OR NEW.service_date IS NULL THEN
      RAISE EXCEPTION 'Escolhe o guia e a data antes de dar o OK';
    END IF;
    NEW.ok_at := now(); NEW.ok_by := auth.uid(); NEW.pending_changes := '[]'::jsonb;
  END IF;
  NEW.status := CASE WHEN NEW.ok_at IS NULL THEN 'draft' WHEN NEW.arrived_at IS NOT NULL THEN 'done'
                     WHEN NEW.departed_at IS NOT NULL THEN 'in_progress' ELSE 'confirmed' END;
  RETURN NEW;
END $$;
CREATE TRIGGER guide_services_before BEFORE INSERT OR UPDATE ON public.guide_services
  FOR EACH ROW EXECUTE FUNCTION public.guide_services_before();

CREATE FUNCTION public.guide_services_history() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE f text; o jsonb := '{}'::jsonb; n jsonb := to_jsonb(NEW);
  skip constant text[] := ARRAY['id','lead_id','day_number','created_at','updated_at','updated_by','pending_changes'];
BEGIN
  IF TG_OP = 'UPDATE' THEN o := to_jsonb(OLD); END IF;
  FOR f IN SELECT jsonb_object_keys(n) LOOP
    CONTINUE WHEN f = ANY (skip);
    IF (o -> f) IS DISTINCT FROM (n -> f) AND NOT (TG_OP = 'INSERT' AND jsonb_typeof(n -> f) = 'null') THEN
      INSERT INTO public.guide_service_history (service_id, changed_by, field, old_value, new_value)
      VALUES (NEW.id, auth.uid(), f, o ->> f, n ->> f);
    END IF;
  END LOOP;
  RETURN NULL;
END $$;
CREATE TRIGGER guide_services_history AFTER INSERT OR UPDATE ON public.guide_services
  FOR EACH ROW EXECUTE FUNCTION public.guide_services_history();

CREATE FUNCTION public.guide_child_history() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE sid uuid; label text; o text; n text;
BEGIN
  IF TG_TABLE_NAME = 'guide_entries' THEN
    IF TG_OP <> 'INSERT' THEN
      sid := OLD.service_id; label := CASE OLD.kind WHEN 'expense' THEN 'despesa' ELSE 'recebimento' END;
      o := concat_ws(' · ', OLD.category, OLD.description, to_char(OLD.amount_cents / 100.0, 'FM999990.00') || ' €',
                     CASE WHEN OLD.checked_at IS NOT NULL THEN 'conferido' END);
    END IF;
    IF TG_OP <> 'DELETE' THEN
      sid := NEW.service_id; label := CASE NEW.kind WHEN 'expense' THEN 'despesa' ELSE 'recebimento' END;
      n := concat_ws(' · ', NEW.category, NEW.description, to_char(NEW.amount_cents / 100.0, 'FM999990.00') || ' €',
                     CASE WHEN NEW.checked_at IS NOT NULL THEN 'conferido' END);
    END IF;
  ELSE
    IF TG_OP <> 'INSERT' THEN
      sid := OLD.service_id; label := 'viatura_' || OLD.kind;
      o := concat_ws(' · ', OLD.km || ' km', OLD.damage, OLD.fuel, OLD.interior, OLD.exterior, OLD.keys, cardinality(OLD.photos) || ' fotos');
    END IF;
    IF TG_OP <> 'DELETE' THEN
      sid := NEW.service_id; label := 'viatura_' || NEW.kind;
      n := concat_ws(' · ', NEW.km || ' km', NEW.damage, NEW.fuel, NEW.interior, NEW.exterior, NEW.keys, cardinality(NEW.photos) || ' fotos');
    END IF;
  END IF;
  IF o IS NOT DISTINCT FROM n OR NOT EXISTS (SELECT 1 FROM public.guide_services WHERE id = sid) THEN RETURN NULL; END IF;
  INSERT INTO public.guide_service_history (service_id, changed_by, field, old_value, new_value)
  VALUES (sid, auth.uid(), label, o, n);
  RETURN NULL;
END $$;
CREATE TRIGGER guide_entries_history AFTER INSERT OR UPDATE OR DELETE ON public.guide_entries
  FOR EACH ROW EXECUTE FUNCTION public.guide_child_history();
CREATE TRIGGER guide_vehicle_logs_history AFTER INSERT OR UPDATE OR DELETE ON public.guide_vehicle_logs
  FOR EACH ROW EXECUTE FUNCTION public.guide_child_history();

CREATE FUNCTION public.guide_history_immutable() RETURNS trigger
LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  -- Só a remoção em cascata (apagar o serviço/lead) pode retirar linhas.
  IF TG_OP = 'DELETE' AND pg_trigger_depth() > 1 THEN RETURN OLD; END IF;
  RAISE EXCEPTION 'O histórico do serviço do guia só aceita novas linhas';
END $$;
CREATE TRIGGER guide_history_immutable BEFORE UPDATE OR DELETE ON public.guide_service_history
  FOR EACH ROW EXECUTE FUNCTION public.guide_history_immutable();

-- 4) Funções internas (não chamáveis pela app) --------------------------------
CREATE FUNCTION public.guide_own_service(p_service uuid) RETURNS public.guide_services
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE g public.guides; s public.guide_services;
BEGIN
  SELECT * INTO g FROM public.guides WHERE user_id = auth.uid() AND active;
  IF g.id IS NULL THEN RAISE EXCEPTION 'Conta não reconhecida' USING ERRCODE = '42501'; END IF;
  SELECT * INTO s FROM public.guide_services WHERE id = p_service AND guide_id = g.id AND ok_at IS NOT NULL;
  IF s.id IS NULL THEN RAISE EXCEPTION 'Serviço não disponível' USING ERRCODE = '42501'; END IF;
  RETURN s;
END $$;

CREATE FUNCTION public.guide_service_view(s public.guide_services) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'id', s.id, 'date', s.service_date, 'status', s.status, 'is_test', s.is_test,
    'title', s.title, 'client', s.client_label,
    'ref', (SELECT l.yt_id FROM public.leads l WHERE l.id = s.lead_id),
    'pickup_time', to_char(s.pickup_time, 'HH24:MI'), 'pickup_location', s.pickup_location,
    'expected_end', to_char(s.expected_end, 'HH24:MI'), 'duration', s.duration,
    'fee_cents', s.fee_cents, 'mbway_cents', s.mbway_cents, 'note', s.note,
    'vehicle_kind', s.vehicle_kind, 'vehicle', s.vehicle,
    'vehicle_pickup_time', to_char(s.vehicle_pickup_time, 'HH24:MI'),
    'vehicle_pickup_place', s.vehicle_pickup_place, 'vehicle_return_place', s.vehicle_return_place,
    'departed_at', s.departed_at, 'arrived_at', s.arrived_at,
    'programme', s.programme, 'pending_changes', s.pending_changes,
    'vehicle_logs', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', v.kind, 'logged_at', v.logged_at, 'km', v.km,
        'damage', v.damage, 'fuel', v.fuel, 'interior', v.interior, 'exterior', v.exterior, 'keys', v.keys, 'photos', v.photos))
      FROM public.guide_vehicle_logs v WHERE v.service_id = s.id), '[]'::jsonb),
    'entries', coalesce((SELECT jsonb_agg(jsonb_build_object('id', e.id, 'kind', e.kind, 'category', e.category,
        'description', e.description, 'amount_cents', e.amount_cents, 'photo_path', e.photo_path, 'doc_number', e.doc_number,
        'nif', e.nif, 'entry_date', e.entry_date, 'checked', e.checked_at IS NOT NULL, 'ops_effect', e.ops_effect) ORDER BY e.created_at)
      FROM public.guide_entries e WHERE e.service_id = s.id), '[]'::jsonb))
$$;

CREATE FUNCTION public.guide_category_pattern(p_category text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE p_category
    WHEN 'Refeição do guia' THEN '^\s*(refei[cç][aã]o|almo[cç]o|jantar|lunch|dinner|meal)\s+(d[oae]s?\s+|for\s+|of\s+)?(guia|guide|motorista|driver)|^\s*guide\s+(meal|lunch)'
    WHEN 'Portagens' THEN '^\s*(portage(m|ns)|tolls?)'
    WHEN 'Estacionamento' THEN '^\s*(estacionamento|parking|parque(amento)?)'
    WHEN 'Lavagem' THEN '^\s*(lavage(m|ns)|car\s*wash)'
    WHEN 'Bilhetes' THEN '^\s*(bilhetes?|entradas?|tickets?)'
    WHEN 'Águas e snacks' THEN '^\s*([aá]guas?|snacks?|water)'
    ELSE NULL END
$$;

CREATE FUNCTION public.guide_ops_recompute(p_op uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n integer; tot bigint; k text;
BEGIN
  SELECT item_key INTO k FROM public.lead_operations WHERE id = p_op;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT count(*), coalesce(sum(amount_cents), 0) INTO n, tot FROM public.guide_entries WHERE operation_id = p_op AND kind = 'expense';
  IF n = 0 AND k LIKE 'guide-%' THEN
    DELETE FROM public.lead_operations WHERE id = p_op;
  ELSE
    UPDATE public.lead_operations SET real_cost = CASE WHEN n = 0 THEN NULL ELSE tot / 100.0 END, updated_at = now() WHERE id = p_op;
  END IF;
END $$;

-- Liga a despesa às Operações da lead: preenche o Real da única linha prevista que corresponde
-- à categoria, ou cria uma linha própria. Em serviços de teste só descreve o que aconteceria.
CREATE FUNCTION public.guide_entry_apply_ops(p_entry uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE e public.guide_entries; s public.guide_services; pat text; n integer := 0; cand uuid; old_op uuid;
  line text; label text; effect jsonb;
BEGIN
  SELECT * INTO e FROM public.guide_entries WHERE id = p_entry;
  IF e.id IS NULL OR e.kind <> 'expense' THEN RETURN NULL; END IF;
  SELECT * INTO s FROM public.guide_services WHERE id = e.service_id;
  old_op := e.operation_id;
  pat := public.guide_category_pattern(e.category);
  IF pat IS NOT NULL THEN
    SELECT count(*), (array_agg(o.id))[1], (array_agg(o.activity_title))[1] INTO n, cand, line
      FROM public.lead_operations o
     WHERE o.lead_id = s.lead_id AND o.day_number = s.day_number AND o.item_key NOT LIKE 'guide-%'
       AND o.activity_title ~* pat
       AND (o.real_cost IS NULL OR EXISTS (SELECT 1 FROM public.guide_entries x WHERE x.operation_id = o.id));
    IF n <> 1 THEN cand := NULL; END IF;
  END IF;
  effect := CASE WHEN cand IS NOT NULL THEN jsonb_build_object('action', 'fill', 'line', line, 'applied', NOT s.is_test)
                 ELSE jsonb_build_object('action', 'new', 'applied', NOT s.is_test) END;
  IF s.is_test THEN
    UPDATE public.guide_entries SET ops_effect = effect WHERE id = e.id;
    RETURN effect;
  END IF;
  IF cand IS NULL THEN
    label := concat_ws(' · ', 'Guia', e.category, nullif(btrim(coalesce(e.description, '')), ''));
    INSERT INTO public.lead_operations (lead_id, item_key, day_number, activity_title, supplier, pax, net_value, real_cost, sort_order, source)
    VALUES (s.lead_id, 'guide-' || e.id, s.day_number, label, (SELECT g.name FROM public.guides g WHERE g.id = s.guide_id), 0, 0, e.amount_cents / 100.0, 9000, 'manual')
    ON CONFLICT (lead_id, item_key) DO UPDATE SET activity_title = EXCLUDED.activity_title, updated_at = now()
    RETURNING id INTO cand;
  END IF;
  UPDATE public.guide_entries SET operation_id = cand, ops_effect = effect WHERE id = e.id;
  IF old_op IS NOT NULL AND old_op <> cand THEN PERFORM public.guide_ops_recompute(old_op); END IF;
  PERFORM public.guide_ops_recompute(cand);
  RETURN effect;
END $$;

REVOKE EXECUTE ON FUNCTION public.guide_own_service(uuid), public.guide_service_view(public.guide_services),
  public.guide_category_pattern(text), public.guide_ops_recompute(uuid), public.guide_entry_apply_ops(uuid)
  FROM PUBLIC, anon, authenticated;

-- 5) Funções do portal (o guia só recebe os campos do ecrã) --------------------
CREATE FUNCTION public.guide_whoami() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE u record; g public.guides; ok boolean := false;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sessão em falta' USING ERRCODE = '42501'; END IF;
  SELECT email, email_confirmed_at, raw_app_meta_data INTO u FROM auth.users WHERE id = auth.uid();
  IF u.email_confirmed_at IS NOT NULL AND coalesce(u.raw_app_meta_data -> 'providers', '[]'::jsonb) ? 'google' THEN
    SELECT * INTO g FROM public.guides WHERE email = lower(u.email) AND active;
    IF g.id IS NOT NULL AND g.user_id IS NULL THEN
      UPDATE public.guides SET user_id = auth.uid() WHERE id = g.id AND user_id IS NULL;
      g.user_id := auth.uid();
    END IF;
    ok := g.id IS NOT NULL AND g.user_id = auth.uid();
  END IF;
  RETURN jsonb_build_object('email', u.email, 'has_role', public.has_any_role(auth.uid()),
    'guide', CASE WHEN ok THEN jsonb_build_object('name', g.name, 'language', g.language, 'billing', g.billing) END);
END $$;

CREATE FUNCTION public.guide_portal_data() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE g public.guides; today date := (now() AT TIME ZONE 'Europe/Lisbon')::date;
BEGIN
  SELECT * INTO g FROM public.guides WHERE user_id = auth.uid() AND active;
  IF g.id IS NULL THEN RAISE EXCEPTION 'Conta não reconhecida' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object('today', today,
    'guide', jsonb_build_object('name', g.name, 'language', g.language, 'billing', g.billing),
    'services', coalesce((SELECT jsonb_agg(public.guide_service_view(s) ORDER BY s.service_date, s.pickup_time)
       FROM public.guide_services s
      WHERE s.guide_id = g.id AND s.ok_at IS NOT NULL AND s.service_date >= today - 400), '[]'::jsonb));
END $$;

CREATE FUNCTION public.guide_set_language(p_language text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF p_language NOT IN ('pt', 'en') THEN RAISE EXCEPTION 'Idioma inválido'; END IF;
  UPDATE public.guides SET language = p_language WHERE user_id = auth.uid() AND active;
END $$;

CREATE FUNCTION public.guide_clock(p_service uuid, p_kind text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.guide_services := public.guide_own_service(p_service);
BEGIN
  IF NOT s.is_test AND s.service_date IS DISTINCT FROM (now() AT TIME ZONE 'Europe/Lisbon')::date THEN
    RAISE EXCEPTION 'Só podes registar a saída e a chegada no dia do serviço';
  END IF;
  PERFORM set_config('guide.self', '1', true);
  IF p_kind = 'out' THEN
    IF s.departed_at IS NOT NULL THEN RAISE EXCEPTION 'A saída já foi registada'; END IF;
    UPDATE public.guide_services SET departed_at = now() WHERE id = s.id RETURNING * INTO s;
  ELSIF p_kind = 'in' THEN
    IF s.departed_at IS NULL THEN RAISE EXCEPTION 'Regista primeiro a saída'; END IF;
    IF s.arrived_at IS NOT NULL THEN RAISE EXCEPTION 'A chegada já foi registada'; END IF;
    UPDATE public.guide_services SET arrived_at = now() WHERE id = s.id RETURNING * INTO s;
  ELSE
    RAISE EXCEPTION 'Pedido inválido';
  END IF;
  PERFORM set_config('guide.self', '', true);
  RETURN jsonb_build_object('departed_at', s.departed_at, 'arrived_at', s.arrived_at);
END $$;

CREATE FUNCTION public.guide_ack_changes(p_service uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.guide_services := public.guide_own_service(p_service);
BEGIN
  IF jsonb_array_length(s.pending_changes) = 0 THEN RETURN; END IF;
  PERFORM set_config('guide.self', '1', true);
  UPDATE public.guide_services SET pending_changes = '[]'::jsonb WHERE id = s.id;
  PERFORM set_config('guide.self', '', true);
  INSERT INTO public.guide_service_history (service_id, changed_by, field, old_value, new_value)
  VALUES (s.id, auth.uid(), 'alteracao_vista', s.pending_changes::text, NULL);
END $$;

CREATE FUNCTION public.guide_save_vehicle_log(p_service uuid, p_kind text, p_km integer, p_damage text, p_fuel text,
  p_interior text, p_exterior text, p_keys text, p_photos text[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.guide_services := public.guide_own_service(p_service); pick public.guide_vehicle_logs; ph text;
BEGIN
  IF s.vehicle_kind <> 'company' THEN RAISE EXCEPTION 'Este serviço não tem viatura da empresa'; END IF;
  IF p_kind NOT IN ('pickup', 'return') OR p_km IS NULL OR p_km < 0 THEN RAISE EXCEPTION 'Pedido inválido'; END IF;
  FOREACH ph IN ARRAY coalesce(p_photos, '{}') LOOP
    IF ph NOT LIKE auth.uid()::text || '/%' THEN RAISE EXCEPTION 'Foto inválida'; END IF;
  END LOOP;
  IF p_kind = 'return' THEN
    SELECT * INTO pick FROM public.guide_vehicle_logs WHERE service_id = s.id AND kind = 'pickup';
    IF pick.id IS NULL THEN RAISE EXCEPTION 'Regista primeiro o levantamento da viatura'; END IF;
    IF p_km < pick.km THEN RAISE EXCEPTION 'Confirma os quilómetros: a entrega não pode ter menos do que o levantamento.'; END IF;
  END IF;
  INSERT INTO public.guide_vehicle_logs (service_id, kind, km, damage, fuel, interior, exterior, keys, photos, created_by)
  VALUES (s.id, p_kind, p_km, p_damage, p_fuel, p_interior, p_exterior, p_keys, coalesce(p_photos, '{}'), auth.uid())
  ON CONFLICT (service_id, kind) DO UPDATE SET km = EXCLUDED.km, damage = EXCLUDED.damage, fuel = EXCLUDED.fuel,
    interior = EXCLUDED.interior, exterior = EXCLUDED.exterior, keys = EXCLUDED.keys,
    photos = public.guide_vehicle_logs.photos || EXCLUDED.photos, updated_at = now();
END $$;

CREATE FUNCTION public.guide_save_entry(p_service uuid, p_entry uuid, p_kind text, p_category text, p_description text,
  p_amount_cents integer, p_photo_path text, p_doc_number text, p_nif text, p_entry_date date) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s public.guide_services := public.guide_own_service(p_service); e public.guide_entries; cat text;
BEGIN
  IF p_amount_cents IS NULL OR p_amount_cents <= 0 OR p_amount_cents > 2000000 THEN RAISE EXCEPTION 'Escreve um valor válido'; END IF;
  IF p_photo_path IS NOT NULL AND p_photo_path NOT LIKE auth.uid()::text || '/%' THEN RAISE EXCEPTION 'Foto inválida'; END IF;
  IF p_entry IS NOT NULL THEN
    SELECT * INTO e FROM public.guide_entries WHERE id = p_entry AND service_id = s.id FOR UPDATE;
    IF e.id IS NULL THEN RAISE EXCEPTION 'Lançamento não encontrado'; END IF;
    IF e.checked_at IS NOT NULL THEN RAISE EXCEPTION 'Este lançamento já foi conferido pela equipa'; END IF;
  ELSIF p_kind NOT IN ('expense', 'receipt') THEN
    RAISE EXCEPTION 'Pedido inválido';
  END IF;
  cat := CASE WHEN coalesce(e.kind, p_kind) = 'expense' THEN p_category END;
  IF coalesce(e.kind, p_kind) = 'expense' AND (cat IS NULL OR cat NOT IN ('Refeição do guia','Portagens','Estacionamento','Lavagem','Bilhetes','Águas e snacks','Outros')) THEN
    RAISE EXCEPTION 'Escolhe a categoria';
  END IF;
  IF e.id IS NOT NULL THEN
    UPDATE public.guide_entries SET category = cat, description = nullif(btrim(coalesce(p_description, '')), ''),
      amount_cents = p_amount_cents, photo_path = coalesce(p_photo_path, photo_path),
      doc_number = nullif(btrim(coalesce(p_doc_number, '')), ''), nif = nullif(btrim(coalesce(p_nif, '')), ''),
      entry_date = coalesce(p_entry_date, entry_date), updated_at = now()
     WHERE id = e.id RETURNING * INTO e;
  ELSE
    INSERT INTO public.guide_entries (service_id, guide_id, kind, category, description, amount_cents, photo_path, doc_number, nif, entry_date)
    VALUES (s.id, s.guide_id, p_kind, cat, nullif(btrim(coalesce(p_description, '')), ''), p_amount_cents, p_photo_path,
      nullif(btrim(coalesce(p_doc_number, '')), ''), nullif(btrim(coalesce(p_nif, '')), ''),
      coalesce(p_entry_date, (now() AT TIME ZONE 'Europe/Lisbon')::date))
    RETURNING * INTO e;
  END IF;
  RETURN jsonb_build_object('id', e.id, 'ops_effect', public.guide_entry_apply_ops(e.id));
END $$;

CREATE FUNCTION public.guide_delete_entry(p_entry uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE e public.guide_entries; s public.guide_services;
BEGIN
  SELECT * INTO e FROM public.guide_entries WHERE id = p_entry;
  IF e.id IS NULL THEN RAISE EXCEPTION 'Lançamento não encontrado' USING ERRCODE = '42501'; END IF;
  s := public.guide_own_service(e.service_id);
  IF e.checked_at IS NOT NULL THEN RAISE EXCEPTION 'Este lançamento já foi conferido pela equipa'; END IF;
  DELETE FROM public.guide_entries WHERE id = e.id;
  IF e.operation_id IS NOT NULL THEN PERFORM public.guide_ops_recompute(e.operation_id); END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.guide_whoami(), public.guide_portal_data(), public.guide_set_language(text),
  public.guide_clock(uuid, text), public.guide_ack_changes(uuid),
  public.guide_save_vehicle_log(uuid, text, integer, text, text, text, text, text, text[]),
  public.guide_save_entry(uuid, uuid, text, text, text, integer, text, text, text, date),
  public.guide_delete_entry(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.guide_whoami(), public.guide_portal_data(), public.guide_set_language(text),
  public.guide_clock(uuid, text), public.guide_ack_changes(uuid),
  public.guide_save_vehicle_log(uuid, text, integer, text, text, text, text, text, text[]),
  public.guide_save_entry(uuid, uuid, text, text, text, integer, text, text, text, date),
  public.guide_delete_entry(uuid) TO authenticated, service_role;

-- 6) Entrada: exceção só para emails que estejam em guides ativo ----------------
CREATE OR REPLACE FUNCTION public.enforce_invited_account() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_agent boolean;
BEGIN
  SELECT COALESCE((raw_app_meta_data->>'is_agent')::boolean, false) INTO v_agent FROM auth.users WHERE id = NEW.id;
  IF NOT FOUND OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.id) THEN RETURN NULL; END IF;
  IF v_agent THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'viewer') ON CONFLICT (user_id, role) DO NOTHING;
    RETURN NULL;
  END IF;
  -- Guia externo: entra sem papel; só o Portal do Guia lhe fica aberto.
  IF EXISTS (SELECT 1 FROM public.guides g JOIN auth.users u ON u.id = NEW.id WHERE g.active AND g.email = lower(u.email)) THEN
    RETURN NULL;
  END IF;
  RAISE EXCEPTION 'Conta sem convite. Pede acesso a um administrador.' USING ERRCODE = '42501';
END $function$;

-- 7) Fotos: espaço privado guide-files -----------------------------------------
CREATE POLICY "guide_files_read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'guide-files' AND (public.is_internal_user(auth.uid()) OR (storage.foldername(name))[1] = auth.uid()::text));
-- guides tem RLS só para internos: a verificação acima precisa de uma função própria.
CREATE FUNCTION public.is_active_guide(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT _user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.guides WHERE user_id = _user_id AND active)
$$;
REVOKE EXECUTE ON FUNCTION public.is_active_guide(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_active_guide(uuid) TO authenticated, service_role;
CREATE POLICY "guide_files_upload_own" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'guide-files' AND (storage.foldername(name))[1] = auth.uid()::text AND public.is_active_guide(auth.uid()));

-- 8) Contas sem papel (guias) ficam fechadas em todas as tabelas e ficheiros -----
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.relname FROM pg_class c
            WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'p') AND c.relrowsecurity LOOP
    EXECUTE format('CREATE POLICY "accounts_without_role_denied" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING ((SELECT public.has_any_role(auth.uid())))', r.relname);
  END LOOP;
END $$;
CREATE POLICY "accounts_without_role_only_guide_files" ON storage.objects AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.has_any_role(auth.uid())) OR (bucket_id = 'guide-files' AND (storage.foldername(name))[1] = auth.uid()::text));
