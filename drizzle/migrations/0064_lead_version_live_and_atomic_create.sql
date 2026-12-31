CREATE OR REPLACE FUNCTION public.set_live_version(p_lead_id uuid, p_version integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  l public.leads; v public.lead_versions; r public.leads;
  prev integer; snap jsonb; g jsonb;
  trip_fields constant text[] := ARRAY['destination','travel_dates','travel_end_date','number_of_days','dates_type',
    'pax','pax_children','pax_infants','budget_level','notes','comfort_level','travel_style','client_type'];
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_internal_user(auth.uid()) OR public.is_agent_user(auth.uid()) THEN
    RAISE EXCEPTION 'Só um utilizador humano da equipa pode escolher a versão LIVE';
  END IF;
  SELECT * INTO l FROM public.leads WHERE id = p_lead_id FOR UPDATE;
  IF l.id IS NULL THEN RAISE EXCEPTION 'Lead não encontrada'; END IF;
  SELECT * INTO v FROM public.lead_versions WHERE lead_id = p_lead_id AND version = p_version;
  IF v.id IS NULL THEN RAISE EXCEPTION 'A versão V% não existe nesta lead', p_version; END IF;
  IF v.is_ai_proposal THEN
    RAISE EXCEPTION 'V% é uma Proposta AI — tem de ser promovida por uma pessoa no TCC (Tornar LIVE da proposta AI)', p_version;
  END IF;
  prev := coalesce(l.active_version, 0);
  IF prev = p_version THEN
    RETURN jsonb_build_object('changed', false, 'previous_version', prev, 'live_version', prev);
  END IF;

  -- 1) A versão que deixa de ser LIVE guarda os dados da viagem tal como estavam na lead.
  SELECT coalesce(jsonb_object_agg(k, to_jsonb(l) -> k), '{}'::jsonb) INTO snap FROM unnest(trip_fields) k;
  UPDATE public.lead_versions SET general_data = coalesce(general_data, '{}'::jsonb) || snap
   WHERE lead_id = p_lead_id AND version = prev;
  IF NOT FOUND THEN
    INSERT INTO public.lead_versions (lead_id, version, name, general_data, route_map_url, route_day_maps, route_map_path, exact_itinerary_pdf_path, pvp_override)
    VALUES (p_lead_id, prev, 'V' || prev, snap, l.route_map_url, coalesce(l.route_day_maps, '[]'::jsonb), l.route_map_path, l.exact_itinerary_pdf_path, l.pvp_override);
  END IF;

  -- 2) A lead passa a espelhar a versão escolhida (dados da viagem + contexto da versão).
  SELECT coalesce(jsonb_object_agg(k, v.general_data -> k), '{}'::jsonb) INTO g
    FROM unnest(trip_fields) k
   WHERE v.general_data ? k AND jsonb_typeof(v.general_data -> k) <> 'null';
  r := jsonb_populate_record(l, g);
  UPDATE public.leads SET
    active_version = p_version,
    destination = r.destination, travel_dates = r.travel_dates, travel_end_date = r.travel_end_date,
    number_of_days = r.number_of_days, dates_type = r.dates_type,
    pax = r.pax, pax_children = r.pax_children, pax_infants = r.pax_infants,
    budget_level = r.budget_level, notes = r.notes, comfort_level = r.comfort_level,
    travel_style = r.travel_style, client_type = r.client_type,
    route_map_url = v.route_map_url, route_day_maps = coalesce(v.route_day_maps, '[]'::jsonb),
    route_map_path = v.route_map_path, exact_itinerary_pdf_path = v.exact_itinerary_pdf_path,
    pvp_override = v.pvp_override
  WHERE id = p_lead_id;

  -- 3) Calendário Reservas YT e CRM voltam a ler a nova LIVE (pela fila de sincronização existente).
  PERFORM public.enqueue_sync('calendar', 'lead', p_lead_id, '{}'::text[], 'set_live_version');
  BEGIN
    IF l.nethunt_record_id IS NOT NULL AND public.nethunt_push_enabled() THEN
      PERFORM public.enqueue_sync('nethunt', 'lead', p_lead_id, ARRAY['value'], 'set_live_version');
    END IF;
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  INSERT INTO public.activity_logs (action_type, entity_type, entity_id, user_id, details)
  VALUES ('lead_version_set_live', 'lead', p_lead_id, auth.uid(),
    jsonb_build_object('previous_version', prev, 'live_version', p_version, 'version_name', v.name));

  RETURN jsonb_build_object('changed', true, 'previous_version', prev, 'live_version', p_version);
END $$;

REVOKE ALL ON FUNCTION public.set_live_version(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_live_version(uuid, integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_lead_version(
  p_lead_id uuid, p_from_version integer, p_public_token text DEFAULT NULL, p_ai jsonb DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path TO '' AS $$
DECLARE
  l public.leads; src public.lead_versions; sp public.proposals;
  nv integer; general jsonb; is_ai boolean := p_ai IS NOT NULL;
  stamp jsonb;
  general_fields constant text[] := ARRAY['yt_id','client_name','email','phone','client_type','destination',
    'travel_dates','travel_end_date','number_of_days','dates_type','pax','pax_children','pax_infants',
    'budget_level','notes','sales_owner','status','comfort_level','travel_style','source'];
BEGIN
  IF NOT is_ai AND public.is_agent_user(auth.uid()) THEN
    RAISE EXCEPTION 'Agentes AI só podem criar versões como Proposta AI';
  END IF;
  SELECT * INTO l FROM public.leads WHERE id = p_lead_id FOR UPDATE;
  IF l.id IS NULL THEN RAISE EXCEPTION 'Lead não encontrada'; END IF;

  SELECT greatest(coalesce(max(version), 0), p_from_version) + 1 INTO nv
    FROM public.lead_versions WHERE lead_id = p_lead_id;
  SELECT * INTO src FROM public.lead_versions WHERE lead_id = p_lead_id AND version = p_from_version;
  SELECT jsonb_object_agg(k, coalesce(to_jsonb(l) -> k, 'null'::jsonb)) INTO general FROM unnest(general_fields) k;

  INSERT INTO public.lead_versions (lead_id, version, name, general_data,
    route_map_url, route_day_maps, route_map_path, exact_itinerary_pdf_path, pvp_override,
    is_ai_proposal, proposed_by_label, proposed_by_key_id, proposed_at)
  VALUES (p_lead_id, nv, CASE WHEN is_ai THEN 'Proposta AI V' || nv ELSE 'V' || nv END, general,
    CASE WHEN src.id IS NOT NULL THEN src.route_map_url ELSE l.route_map_url END,
    coalesce(CASE WHEN src.id IS NOT NULL THEN src.route_day_maps ELSE l.route_day_maps END, '[]'::jsonb),
    CASE WHEN src.id IS NOT NULL THEN src.route_map_path ELSE l.route_map_path END,
    CASE WHEN src.id IS NOT NULL THEN src.exact_itinerary_pdf_path ELSE l.exact_itinerary_pdf_path END,
    CASE WHEN src.id IS NOT NULL THEN src.pvp_override ELSE l.pvp_override END,
    is_ai, p_ai ->> 'proposed_by_label', nullif(p_ai ->> 'proposed_by_key_id', '')::uuid,
    CASE WHEN is_ai THEN now() END);

  stamp := jsonb_build_object('version', nv, 'created_at', now(), 'updated_at', now());

  -- Planner e custos: linhas já existentes com o número da nova versão são substituídas (upsert por dia).
  DELETE FROM public.lead_planner_data t WHERE t.lead_id = p_lead_id AND t.version = nv
    AND t.day_number IN (SELECT s.day_number FROM public.lead_planner_data s WHERE s.lead_id = p_lead_id AND s.version = p_from_version);
  INSERT INTO public.lead_planner_data
  SELECT (x.r).* FROM (
    SELECT jsonb_populate_record(NULL::public.lead_planner_data, to_jsonb(s) || stamp || jsonb_build_object('id', gen_random_uuid())) AS r
      FROM public.lead_planner_data s WHERE s.lead_id = p_lead_id AND s.version = p_from_version) x;

  DELETE FROM public.lead_costing_data t WHERE t.lead_id = p_lead_id AND t.version = nv
    AND t.day_number IN (SELECT s.day_number FROM public.lead_costing_data s WHERE s.lead_id = p_lead_id AND s.version = p_from_version);
  INSERT INTO public.lead_costing_data
  SELECT (x.r).* FROM (
    SELECT jsonb_populate_record(NULL::public.lead_costing_data, to_jsonb(s) || stamp || jsonb_build_object('id', gen_random_uuid())) AS r
      FROM public.lead_costing_data s WHERE s.lead_id = p_lead_id AND s.version = p_from_version) x;

  IF EXISTS (SELECT 1 FROM public.travel_plans s WHERE s.lead_id = p_lead_id AND s.version = p_from_version) THEN
    DELETE FROM public.travel_plans t WHERE t.lead_id = p_lead_id AND t.version = nv;
    INSERT INTO public.travel_plans
    SELECT (x.r).* FROM (
      SELECT jsonb_populate_record(NULL::public.travel_plans, to_jsonb(s) || stamp || jsonb_build_object('id', gen_random_uuid(), 'created_by', NULL)) AS r
        FROM public.travel_plans s WHERE s.lead_id = p_lead_id AND s.version = p_from_version) x;
  END IF;

  -- Proposta digital: cópia em rascunho com link novo; o link antigo fica congelado.
  SELECT * INTO sp FROM public.proposals WHERE lead_id = p_lead_id AND version = p_from_version LIMIT 1;
  IF sp.id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.proposals WHERE lead_id = p_lead_id AND version = nv) THEN
    IF coalesce(p_public_token, '') = '' THEN RAISE EXCEPTION 'Falta o link público para a proposta da nova versão'; END IF;
    INSERT INTO public.proposals
    SELECT (jsonb_populate_record(NULL::public.proposals, to_jsonb(sp) || stamp || jsonb_build_object(
      'id', gen_random_uuid(), 'created_by', NULL, 'public_token', p_public_token,
      'status', 'draft', 'sent_at', NULL, 'approved_at', NULL))).*;
  END IF;

  -- Propostas AI nunca ficam LIVE: uma pessoa promove-as no TCC.
  IF NOT is_ai THEN
    UPDATE public.leads SET active_version = nv WHERE id = p_lead_id;
  END IF;
  RETURN nv;
END $$;

REVOKE ALL ON FUNCTION public.create_lead_version(uuid, integer, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_lead_version(uuid, integer, text, jsonb) TO authenticated, service_role;