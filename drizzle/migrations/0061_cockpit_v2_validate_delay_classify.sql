CREATE OR REPLACE FUNCTION public.decision_action(p_id uuid, p_action text, p_note text DEFAULT NULL::text, p_until timestamp with time zone DEFAULT NULL::timestamp with time zone, p_prepared jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE d public.decisions; r jsonb; stamp timestamptz; label text; v_side text; v_ref text; v_lead uuid;
BEGIN
 SELECT * INTO d FROM public.decisions WHERE id=p_id FOR UPDATE; PERFORM public.assert_cockpit_decision_access(p_id);
 IF NOT FOUND OR auth.uid() IS NULL OR public.is_agent_user(auth.uid()) OR NOT public.can_read_decision(d.side) THEN RAISE EXCEPTION 'Decisão reservada a humanos autorizados'; END IF;
 IF p_action='classify' THEN
  IF d.status NOT IN ('open','snoozed') OR p_prepared IS NULL THEN RAISE EXCEPTION 'Cartão não classificável'; END IF;
  v_side:=p_prepared->>'side'; v_ref:=nullif(upper(trim(coalesce(p_prepared->>'yt_ref',''))),'');
  IF v_side IS NOT NULL AND v_side NOT IN ('sales','ops','management','noise') THEN RAISE EXCEPTION 'Classificação inválida'; END IF;
  IF v_ref IS NOT NULL THEN
   SELECT id INTO v_lead FROM public.leads WHERE upper(yt_id)=v_ref LIMIT 1;
   IF v_lead IS NULL THEN RAISE EXCEPTION 'File % não encontrada', v_ref; END IF;
   UPDATE public.decisions SET lead_id=v_lead,yt_ref=v_ref,updated_at=now() WHERE id=p_id;
  END IF;
  IF v_side='noise' THEN
   UPDATE public.decisions SET status='rejected',closed_reason='Ruído — arquivado por decisão humana',decided_by=auth.uid(),decided_at=now(),updated_at=now() WHERE id=p_id;
  ELSIF v_side IS NOT NULL THEN
   UPDATE public.decisions SET side=v_side,updated_at=now() WHERE id=p_id;
  END IF;
  INSERT INTO public.decision_events(decision_id,action,actor_id,details) VALUES(p_id,'classify',auth.uid(),jsonb_build_object('before',jsonb_build_object('side',d.side,'yt_ref',d.yt_ref),'after',p_prepared));
  RETURN jsonb_build_object('classified',true);
 END IF;
 IF p_action='edit' AND d.source_table='ai_action_queue' THEN
  IF d.status NOT IN ('open','snoozed') OR p_prepared IS NULL OR jsonb_typeof(p_prepared)<>'object' THEN RAISE EXCEPTION 'Cartão não editável'; END IF;
  UPDATE public.ai_action_queue SET payload_approved=p_prepared WHERE status='pending' AND id IN(SELECT source_id FROM public.decision_sources WHERE decision_id=p_id AND source_table='ai_action_queue');
  UPDATE public.decisions SET prepared=p_prepared,updated_at=now() WHERE id=p_id;
  INSERT INTO public.decision_events(decision_id,action,actor_id,details) VALUES(p_id,'edit',auth.uid(),jsonb_build_object('before',d.prepared,'after',p_prepared));
  RETURN jsonb_build_object('saved',true);
 END IF;
 IF p_action='cancel_send' THEN
  IF d.kind NOT IN ('client_email','fse_email') OR d.status<>'approved' THEN RAISE EXCEPTION 'Este envio não está agendado'; END IF;
  UPDATE public.ai_action_queue SET execution_state='cancelled',scheduled_for=NULL WHERE id=d.source_id AND execution_state='scheduled';
  IF NOT FOUND THEN RAISE EXCEPTION 'Envio já reservado; não é possível cancelar'; END IF;
  UPDATE public.decisions SET status='rejected',scheduled_for=NULL,closed_reason='Envio cancelado por decisão humana',decided_by=auth.uid(),decided_at=now() WHERE id=p_id;
  INSERT INTO public.decision_events(decision_id,action,actor_id) VALUES(p_id,'cancel_send',auth.uid()); RETURN jsonb_build_object('cancelled',true);
 END IF;
 IF p_action='approve' AND d.status IN ('approved','executed') THEN RETURN jsonb_build_object('already_approved',true,'scheduled_for',d.scheduled_for); END IF;
 r:=public.decision_action_original(p_id,p_action,CASE WHEN p_action='approve' THEN p_note ELSE p_note END,CASE WHEN p_action='approve' THEN NULL ELSE p_until END,p_prepared);
 IF p_action='approve' THEN
  SELECT coalesce(full_name,'Equipa') INTO label FROM public.profiles WHERE id=auth.uid();
  IF d.source_table='ai_action_queue' THEN
   stamp:=CASE WHEN d.kind IN ('client_email','fse_email') THEN greatest(coalesce(p_until,now()+interval '30 minutes'),now()) ELSE NULL END;
   UPDATE public.ai_action_queue SET payload_approved=coalesce(payload_approved,payload),scheduled_for=stamp,execution_state=CASE WHEN stamp IS NULL THEN 'idle' ELSE 'scheduled' END WHERE id IN(SELECT source_id FROM public.decision_sources WHERE decision_id=p_id AND source_table='ai_action_queue');
   UPDATE public.decisions SET scheduled_for=stamp,prepared=coalesce((SELECT payload_approved FROM public.ai_action_queue WHERE id=d.source_id),prepared) WHERE id=p_id;
  ELSIF d.kind IN ('task','alert') THEN
   UPDATE public.decisions SET status='executed',executed_at=now(),execution_result=jsonb_build_object('handled',true) WHERE id=p_id;
   INSERT INTO public.workbench_auto_log(lead_id,side,what,trace,created_by_agent) VALUES(d.lead_id,CASE WHEN d.side='ops' THEN 'ops' ELSE 'sales' END,d.title||' — concluído',CASE WHEN d.lead_id IS NOT NULL THEN '/leads/'||d.lead_id::text ELSE '/cockpit' END,'Aprovado por '||coalesce(label,'Equipa')||' no Cockpit');
  END IF;
 END IF;
 RETURN r||jsonb_build_object('scheduled_for',stamp);
END $function$;

CREATE OR REPLACE FUNCTION public.claim_decision_execution(p_id uuid, p_send_now boolean DEFAULT false)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE d public.decisions; q public.ai_action_queue; token uuid:=gen_random_uuid(); scheduler boolean:=auth.role()='service_role';
BEGIN
 SELECT * INTO d FROM public.decisions WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR d.source_table<>'ai_action_queue' THEN RAISE EXCEPTION 'Execução AI indisponível'; END IF;
 IF NOT scheduler THEN PERFORM public.assert_cockpit_decision_access(p_id); END IF;
 IF scheduler THEN
  IF d.kind NOT IN ('client_email','fse_email') OR p_send_now THEN RAISE EXCEPTION 'Agendamento reservado a emails aprovados'; END IF;
 ELSIF NOT ((public.is_cockpit_human() AND public.can_read_decision(d.side)) OR (d.kind='fse_email' AND d.via_chat AND public.is_chat_relay())) THEN
  RAISE EXCEPTION 'Execução reservada a humanos autorizados no Cockpit' USING ERRCODE='42501';
 END IF;
 SELECT * INTO q FROM public.ai_action_queue WHERE id=d.source_id FOR UPDATE; IF q.type IN ('client_email','payment_link') AND (q.reviewed_by IS NULL OR q.reviewed_at IS NULL OR public.is_agent_user(q.reviewed_by)) THEN RAISE EXCEPTION 'Execução exige aprovação humana anterior no Cockpit' USING ERRCODE='42501'; END IF;
 IF q.status='executed' OR q.execution_state IN ('running','done','cancelled','uncertain') THEN RETURN jsonb_build_object('skipped',true,'state',q.execution_state); END IF;
 IF q.status NOT IN ('approved','failed') OR (q.status='failed' AND NOT q.retry_safe) THEN RAISE EXCEPTION 'Item não aprovado ou envio incerto; verificar antes de repetir'; END IF;
 IF scheduler AND (q.execution_state<>'scheduled' OR q.scheduled_for>now()) THEN RETURN jsonb_build_object('skipped',true); END IF;
 IF NOT scheduler AND NOT p_send_now AND (q.type='client_email' OR q.execution_state='scheduled') THEN RETURN jsonb_build_object('skipped',true,'scheduled_for',q.scheduled_for); END IF;
 IF q.status='failed' THEN UPDATE public.ai_action_queue SET status='approved' WHERE id=q.id; END IF;
 UPDATE public.ai_action_queue SET execution_state='running',execution_token=token,error=NULL WHERE id=q.id;
 RETURN jsonb_build_object('token',token,'item',to_jsonb(q),'payload',coalesce(q.payload_approved,q.payload));
END $function$;

CREATE OR REPLACE FUNCTION public.dispatch_scheduled_decisions()
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE d record; secret text; count_sent integer:=0;
BEGIN
 secret:=public.get_sync_worker_secret(); IF secret IS NULL THEN RETURN 0; END IF;
 FOR d IN SELECT x.id FROM public.decisions x JOIN public.ai_action_queue q ON q.id=x.source_id WHERE x.source_table='ai_action_queue' AND x.status='approved' AND q.type IN ('client_email','fse_email') AND q.status='approved' AND q.execution_state='scheduled' AND q.scheduled_for<=now() ORDER BY q.scheduled_for LIMIT 100 LOOP
  PERFORM net.http_post(url:='https://jufqscczzmioauzkqztj.supabase.co/functions/v1/execute-decision',headers:=jsonb_build_object('Content-Type','application/json','x-sync-secret',secret),body:=jsonb_build_object('decision_id',d.id,'send_now',false),timeout_milliseconds:=60000); count_sent:=count_sent+1;
 END LOOP;
 RETURN count_sent;
END $function$;

SELECT cron.alter_job(jobid, schedule := '*/5 * * * *') FROM cron.job WHERE jobname='cockpit-client-emails-0800';