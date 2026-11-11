CREATE OR REPLACE FUNCTION public.book_appointment(p_service_ids uuid[], p_start timestamp with time zone)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
 v_uid uuid := auth.uid();
 v_dur int; v_price numeric; v_count int; v_problem text; v_id uuid; v_end timestamptz;
BEGIN
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Faça login para agendar.'; END IF;
 IF public.has_role(v_uid, 'admin'::public.app_role) THEN RAISE EXCEPTION 'A conta administrativa não pode realizar agendamentos como cliente.'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid) THEN RAISE EXCEPTION 'Perfil não encontrado.'; END IF;
 IF p_service_ids IS NULL OR array_length(p_service_ids, 1) IS NULL OR array_length(p_service_ids, 1) > 10 THEN RAISE EXCEPTION 'Selecione ao menos um serviço.'; END IF;
 SELECT count(*), sum(duration_minutes), sum(price) INTO v_count, v_dur, v_price
 FROM public.services s JOIN unnest(p_service_ids) u(id) ON u.id = s.id WHERE s.active AND NOT s.archived;
 IF v_count <> array_length(p_service_ids, 1) THEN RAISE EXCEPTION 'Um dos serviços selecionados não está disponível.'; END IF;
 v_end := p_start + make_interval(mins => v_dur);
 PERFORM pg_advisory_xact_lock(hashtext('gentil_booking'));
 v_problem := public.slot_problem(p_start, v_end);
 IF v_problem IS NOT NULL THEN RAISE EXCEPTION '%', v_problem; END IF;
 INSERT INTO public.appointments (client_id, start_at, end_at, total_price, total_duration) VALUES (v_uid, p_start, v_end, v_price, v_dur) RETURNING id INTO v_id;
 INSERT INTO public.appointment_services (appointment_id, service_id, service_name, price, duration_minutes, position)
 SELECT v_id, s.id, s.name, s.price, s.duration_minutes, u.ord FROM unnest(p_service_ids) WITH ORDINALITY u(id, ord) JOIN public.services s ON s.id = u.id;
 RETURN v_id;
EXCEPTION WHEN exclusion_violation THEN RAISE EXCEPTION 'Este horário acabou de ser reservado. Escolha outro horário.';
END $function$;