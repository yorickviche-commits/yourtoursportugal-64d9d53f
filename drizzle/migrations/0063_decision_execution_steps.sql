CREATE OR REPLACE FUNCTION public.decision_fill_execution_steps()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
DECLARE names text[]; n int; i int; out jsonb := '[]'::jsonb; failed boolean := NEW.status='failed';
BEGIN
 IF NEW.status NOT IN ('executed','failed') OR NEW.status IS NOT DISTINCT FROM OLD.status THEN RETURN NEW; END IF;
 IF jsonb_typeof(NEW.execution_result->'steps')='array' THEN RETURN NEW; END IF;
 IF jsonb_typeof(NEW.prepared->'planned_actions')='array' AND jsonb_array_length(NEW.prepared->'planned_actions')>0 THEN
  SELECT array_agg(coalesce(x->>'step','Passo')) INTO names FROM jsonb_array_elements(NEW.prepared->'planned_actions') x;
 ELSE
  names := CASE NEW.kind
   WHEN 'client_email' THEN ARRAY['Email enviado','Registo na timeline']
   WHEN 'fse_email' THEN ARRAY['Email enviado','Registo na timeline']
   WHEN 'payment_link' THEN ARRAY['Link de pagamento criado','Registo nos pagamentos']
   WHEN 'finance_item' THEN ARRAY['Item aprovado para o Tesoureiro']
   WHEN 'task' THEN ARRAY['Tarefa tratada']
   ELSE ARRAY['Alerta tratado'] END;
 END IF;
 n := coalesce(array_length(names,1),0);
 FOR i IN 1..n LOOP
  out := out || jsonb_build_array(jsonb_build_object('step',names[i],'at',now(),
   'ok', NOT failed,
   'detail', CASE WHEN NOT failed THEN 'feito' WHEN i=1 THEN coalesce(NEW.execution_error,'falhou') ELSE 'não executado' END));
 END LOOP;
 NEW.execution_result := coalesce(CASE WHEN jsonb_typeof(NEW.execution_result)='object' THEN NEW.execution_result END,'{}'::jsonb) || jsonb_build_object('steps',out);
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS decisions_fill_execution_steps ON public.decisions;
CREATE TRIGGER decisions_fill_execution_steps BEFORE UPDATE ON public.decisions FOR EACH ROW EXECUTE FUNCTION public.decision_fill_execution_steps();