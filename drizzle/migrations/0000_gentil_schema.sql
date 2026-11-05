CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE public.app_role AS ENUM ('admin', 'client');
CREATE TYPE public.appointment_status AS ENUM ('confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE public.payment_method AS ENUM ('pix', 'cash', 'credit_card', 'debit_card');
CREATE TYPE public.block_kind AS ENUM ('slot', 'day', 'vacation', 'holiday', 'other');
CREATE TYPE public.reward_status AS ENUM ('available', 'used');

-- Roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Profiles (clients)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  age int NOT NULL CHECK (age BETWEEN 1 AND 120),
  whatsapp text NOT NULL CHECK (whatsapp ~ '^[0-9]{10,13}$'),
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (char_length(full_name) BETWEEN 3 AND 120)
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profile read own or admin" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profile update own" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.protect_profile_email()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.email := OLD.email;
  NEW.created_at := OLD.created_at;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER profiles_protect BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_profile_email();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, age, whatsapp, email)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), 'Cliente'),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'age', '')::int, 18),
    COALESCE(NULLIF(regexp_replace(COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''), '\D', '', 'g'), ''), '0000000000'),
    NEW.email
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'client') ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Services
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  duration_minutes int NOT NULL CHECK (duration_minutes BETWEEN 5 AND 480),
  active boolean NOT NULL DEFAULT true,
  archived boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.services TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "services public read active" ON public.services FOR SELECT TO anon, authenticated USING ((active AND NOT archived) OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "services admin insert" ON public.services FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "services admin update" ON public.services FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "services admin delete" ON public.services FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.services (name, description, price, duration_minutes, sort_order) VALUES
('Corte de cabelo', 'Corte masculino tradicional ou moderno, com acabamento na navalha e finalização.', 70.00, 40, 1),
('Barba', 'Barba desenhada e aparada com toalha quente, navalha e finalização.', 40.00, 15, 2),
('Cabelo + Barba', 'O atendimento completo: corte de cabelo e barba com todo o cuidado.', 100.00, 55, 3);

-- Appointments
CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  total_price numeric(10,2) NOT NULL CHECK (total_price >= 0),
  total_duration int NOT NULL CHECK (total_duration > 0),
  status public.appointment_status NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_at > start_at),
  CONSTRAINT appointments_no_overlap EXCLUDE USING gist (tstzrange(start_at, end_at, '[)') WITH &&) WHERE (status IN ('confirmed', 'completed'))
);
CREATE INDEX appointments_client_idx ON public.appointments (client_id, start_at);
CREATE INDEX appointments_start_idx ON public.appointments (start_at);
GRANT SELECT ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "appointments read own or admin" ON public.appointments FOR SELECT TO authenticated USING (client_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.appointment_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
  service_name text NOT NULL,
  price numeric(10,2) NOT NULL,
  duration_minutes int NOT NULL,
  position int NOT NULL DEFAULT 0
);
CREATE INDEX appointment_services_appt_idx ON public.appointment_services (appointment_id);
GRANT SELECT ON public.appointment_services TO authenticated;
GRANT ALL ON public.appointment_services TO service_role;
ALTER TABLE public.appointment_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "appt services read own or admin" ON public.appointment_services FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.appointments a WHERE a.id = appointment_id AND a.client_id = auth.uid())
);

-- Schedule blocks
CREATE TABLE public.schedule_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  kind public.block_kind NOT NULL DEFAULT 'other',
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_at > start_at)
);
GRANT SELECT, INSERT, DELETE ON public.schedule_blocks TO authenticated;
GRANT ALL ON public.schedule_blocks TO service_role;
ALTER TABLE public.schedule_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blocks admin read" ON public.schedule_blocks FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "blocks admin insert" ON public.schedule_blocks FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "blocks admin delete" ON public.schedule_blocks FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Loyalty rewards
CREATE TABLE public.loyalty_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  milestone int NOT NULL CHECK (milestone > 0),
  amount numeric(10,2) NOT NULL DEFAULT 40.00,
  status public.reward_status NOT NULL DEFAULT 'available',
  earned_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz,
  UNIQUE (client_id, milestone)
);
GRANT SELECT ON public.loyalty_rewards TO authenticated;
GRANT ALL ON public.loyalty_rewards TO service_role;
ALTER TABLE public.loyalty_rewards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rewards read own or admin" ON public.loyalty_rewards FOR SELECT TO authenticated USING (client_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Payments
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL UNIQUE REFERENCES public.appointments(id) ON DELETE CASCADE,
  amount_received numeric(10,2) NOT NULL CHECK (amount_received >= 0),
  method public.payment_method NOT NULL,
  received_at timestamptz NOT NULL,
  discount_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  reward_id uuid REFERENCES public.loyalty_rewards(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments admin read" ON public.payments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Reward usage history
CREATE TABLE public.loyalty_reward_usages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reward_id uuid NOT NULL UNIQUE REFERENCES public.loyalty_rewards(id) ON DELETE CASCADE,
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  used_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.loyalty_reward_usages TO authenticated;
GRANT ALL ON public.loyalty_reward_usages TO service_role;
ALTER TABLE public.loyalty_reward_usages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usages read own or admin" ON public.loyalty_reward_usages FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.loyalty_rewards r WHERE r.id = reward_id AND r.client_id = auth.uid())
);

-- Gallery
CREATE TABLE public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  storage_path text,
  caption text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gallery_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_images TO authenticated;
GRANT ALL ON public.gallery_images TO service_role;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gallery public read" ON public.gallery_images FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "gallery admin insert" ON public.gallery_images FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "gallery admin update" ON public.gallery_images FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "gallery admin delete" ON public.gallery_images FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.gallery_images (image_url, caption, sort_order) VALUES
('/__l5e/assets-v1/5dcc21b5-db1a-4d17-8e83-25503ee66d3d/corte-1.jpg', 'Corte social clássico', 1),
('/__l5e/assets-v1/a5e9165d-fb80-4571-817e-e7903880d3ab/corte-2.jpg', 'Corte curto com barba', 2),
('/__l5e/assets-v1/6528e39d-29c2-438b-b5ce-f34a94dc0d94/corte-3.jpg', 'Corte infantil penteado', 3),
('/__l5e/assets-v1/35683506-3efd-4f10-8d00-bda8c50a7dac/corte-4.jpg', 'Degradê com topete', 4),
('/__l5e/assets-v1/1db2d8d8-e0f2-4956-8266-6fc619f2de42/corte-5.jpg', 'Corte infantil', 5),
('/__l5e/assets-v1/868fb2bd-6e1c-47bf-9071-f4d74d05c30b/corte-6.jpg', 'Degradê com penteado para trás', 6),
('/__l5e/assets-v1/ad7109a9-b515-4bfc-9c42-0873b0e7a9f5/corte-7.jpg', 'Degradê com textura', 7);

-- ============ Business logic ============

-- Working periods for a São Paulo local date (Tue–Sat 08:00–11:00, 12:30–19:00)
CREATE OR REPLACE FUNCTION public.work_periods(p_date date)
RETURNS TABLE (period_start timestamptz, period_end timestamptz)
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT ((p_date + s) AT TIME ZONE 'America/Sao_Paulo'), ((p_date + e) AT TIME ZONE 'America/Sao_Paulo')
  FROM (VALUES (time '08:00', time '11:00'), (time '12:30', time '19:00')) v(s, e)
  WHERE extract(isodow FROM p_date) BETWEEN 2 AND 6
$$;

-- Is an interval bookable? (rules only; ignores appointment p_ignore)
CREATE OR REPLACE FUNCTION public.slot_problem(p_start timestamptz, p_end timestamptz)
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_date date := (p_start AT TIME ZONE 'America/Sao_Paulo')::date;
BEGIN
  IF p_start < now() THEN RETURN 'Não é possível agendar em datas ou horários passados.'; END IF;
  IF p_start < now() + interval '24 hours' THEN RETURN 'Os agendamentos precisam ser feitos com pelo menos 24 horas de antecedência.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.work_periods(v_date) wp WHERE p_start >= wp.period_start AND p_end <= wp.period_end) THEN
    RETURN 'Horário fora do expediente, no intervalo de almoço ou ultrapassando o fechamento.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.schedule_blocks b WHERE tstzrange(b.start_at, b.end_at, '[)') && tstzrange(p_start, p_end, '[)')) THEN
    RETURN 'Este horário está bloqueado na agenda.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.appointments a WHERE a.status IN ('confirmed','completed') AND tstzrange(a.start_at, a.end_at, '[)') && tstzrange(p_start, p_end, '[)')) THEN
    RETURN 'Este horário acabou de ser reservado. Escolha outro horário.';
  END IF;
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.slot_problem(timestamptz, timestamptz) FROM PUBLIC, anon, authenticated;

-- Available start times for a date and total duration (15‑min grid)
CREATE OR REPLACE FUNCTION public.get_available_slots(p_date date, p_duration int)
RETURNS TABLE (slot_start timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_duration IS NULL OR p_duration < 5 OR p_duration > 480 THEN RETURN; END IF;
  RETURN QUERY
  SELECT g.t FROM public.work_periods(p_date) wp
  CROSS JOIN LATERAL generate_series(wp.period_start, wp.period_end - make_interval(mins => p_duration), interval '15 minutes') g(t)
  WHERE public.slot_problem(g.t, g.t + make_interval(mins => p_duration)) IS NULL
  ORDER BY g.t;
END $$;
GRANT EXECUTE ON FUNCTION public.get_available_slots(date, int) TO anon, authenticated;

-- Book an appointment (client)
CREATE OR REPLACE FUNCTION public.book_appointment(p_service_ids uuid[], p_start timestamptz)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_dur int; v_price numeric; v_count int; v_problem text; v_id uuid; v_end timestamptz;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Faça login para agendar.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid) THEN RAISE EXCEPTION 'Perfil não encontrado.'; END IF;
  IF p_service_ids IS NULL OR array_length(p_service_ids, 1) IS NULL OR array_length(p_service_ids, 1) > 10 THEN RAISE EXCEPTION 'Selecione ao menos um serviço.'; END IF;

  SELECT count(*), sum(duration_minutes), sum(price) INTO v_count, v_dur, v_price
  FROM public.services s JOIN unnest(p_service_ids) u(id) ON u.id = s.id
  WHERE s.active AND NOT s.archived;
  IF v_count <> array_length(p_service_ids, 1) THEN RAISE EXCEPTION 'Um dos serviços selecionados não está disponível.'; END IF;

  v_end := p_start + make_interval(mins => v_dur);
  PERFORM pg_advisory_xact_lock(hashtext('gentil_booking'));
  v_problem := public.slot_problem(p_start, v_end);
  IF v_problem IS NOT NULL THEN RAISE EXCEPTION '%', v_problem; END IF;

  INSERT INTO public.appointments (client_id, start_at, end_at, total_price, total_duration)
  VALUES (v_uid, p_start, v_end, v_price, v_dur) RETURNING id INTO v_id;

  INSERT INTO public.appointment_services (appointment_id, service_id, service_name, price, duration_minutes, position)
  SELECT v_id, s.id, s.name, s.price, s.duration_minutes, u.ord
  FROM unnest(p_service_ids) WITH ORDINALITY u(id, ord) JOIN public.services s ON s.id = u.id;

  RETURN v_id;
EXCEPTION WHEN exclusion_violation THEN
  RAISE EXCEPTION 'Este horário acabou de ser reservado. Escolha outro horário.';
END $$;
REVOKE EXECUTE ON FUNCTION public.book_appointment(uuid[], timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.book_appointment(uuid[], timestamptz) TO authenticated;

-- Loyalty: grant rewards for each 10 completed visits (idempotent)
CREATE OR REPLACE FUNCTION public.sync_loyalty(p_client uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_done int; i int;
BEGIN
  SELECT count(*) INTO v_done FROM public.appointments WHERE client_id = p_client AND status = 'completed';
  FOR i IN 1..(v_done / 10) LOOP
    INSERT INTO public.loyalty_rewards (client_id, milestone, amount) VALUES (p_client, i, 40.00)
    ON CONFLICT (client_id, milestone) DO NOTHING;
  END LOOP;
END $$;
REVOKE EXECUTE ON FUNCTION public.sync_loyalty(uuid) FROM PUBLIC, anon, authenticated;

-- Admin: complete with payment
CREATE OR REPLACE FUNCTION public.admin_complete_appointment(p_appointment_id uuid, p_amount numeric, p_method public.payment_method, p_received_at timestamptz, p_reward_id uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.appointments; r public.loyalty_rewards; v_discount numeric := 0;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acesso negado.'; END IF;
  IF p_amount IS NULL OR p_amount < 0 THEN RAISE EXCEPTION 'Valor recebido inválido.'; END IF;
  IF p_received_at IS NULL THEN RAISE EXCEPTION 'Informe a data do recebimento.'; END IF;
  SELECT * INTO a FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Agendamento não encontrado.'; END IF;
  IF a.status = 'completed' THEN RAISE EXCEPTION 'Este atendimento já foi concluído.'; END IF;
  IF a.status <> 'confirmed' THEN RAISE EXCEPTION 'Apenas agendamentos confirmados podem ser concluídos.'; END IF;

  IF p_reward_id IS NOT NULL THEN
    SELECT * INTO r FROM public.loyalty_rewards WHERE id = p_reward_id FOR UPDATE;
    IF NOT FOUND OR r.client_id <> a.client_id THEN RAISE EXCEPTION 'Recompensa inválida para este cliente.'; END IF;
    IF r.status <> 'available' THEN RAISE EXCEPTION 'Esta recompensa já foi utilizada.'; END IF;
    v_discount := LEAST(r.amount, a.total_price);
    UPDATE public.loyalty_rewards SET status = 'used', used_at = now() WHERE id = r.id;
    INSERT INTO public.loyalty_reward_usages (reward_id, appointment_id, amount) VALUES (r.id, a.id, v_discount);
  END IF;

  UPDATE public.appointments SET status = 'completed', updated_at = now() WHERE id = a.id;
  INSERT INTO public.payments (appointment_id, amount_received, method, received_at, discount_amount, reward_id)
  VALUES (a.id, p_amount, p_method, p_received_at, v_discount, p_reward_id);
  PERFORM public.sync_loyalty(a.client_id);
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_complete_appointment(uuid, numeric, public.payment_method, timestamptz, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_complete_appointment(uuid, numeric, public.payment_method, timestamptz, uuid) TO authenticated;

-- Admin: change status (confirmed / cancelled / no_show)
CREATE OR REPLACE FUNCTION public.admin_set_status(p_appointment_id uuid, p_status public.appointment_status)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.appointments; u public.loyalty_reward_usages;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acesso negado.'; END IF;
  IF p_status = 'completed' THEN RAISE EXCEPTION 'Use a conclusão com registro de pagamento.'; END IF;
  SELECT * INTO a FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Agendamento não encontrado.'; END IF;
  IF a.status = p_status THEN RETURN; END IF;

  IF a.status = 'completed' THEN
    -- revert payment and restore any reward used on this visit
    FOR u IN SELECT * FROM public.loyalty_reward_usages WHERE appointment_id = a.id LOOP
      UPDATE public.loyalty_rewards SET status = 'available', used_at = NULL WHERE id = u.reward_id;
      DELETE FROM public.loyalty_reward_usages WHERE id = u.id;
    END LOOP;
    DELETE FROM public.payments WHERE appointment_id = a.id;
  END IF;

  BEGIN
    UPDATE public.appointments SET status = p_status, updated_at = now() WHERE id = a.id;
  EXCEPTION WHEN exclusion_violation THEN
    RAISE EXCEPTION 'Não é possível reativar: o horário já está ocupado por outro agendamento.';
  END;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_status(uuid, public.appointment_status) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_status(uuid, public.appointment_status) TO authenticated;

-- Admin: create a block (rejects overlap with active appointments)
CREATE OR REPLACE FUNCTION public.admin_create_block(p_start timestamptz, p_end timestamptz, p_kind public.block_kind, p_reason text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid; v_n int;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acesso negado.'; END IF;
  IF p_end <= p_start THEN RAISE EXCEPTION 'O fim do bloqueio deve ser depois do início.'; END IF;
  INSERT INTO public.schedule_blocks (start_at, end_at, kind, reason) VALUES (p_start, p_end, p_kind, left(coalesce(p_reason, ''), 200)) RETURNING id INTO v_id;
  RETURN v_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_create_block(timestamptz, timestamptz, public.block_kind, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_block(timestamptz, timestamptz, public.block_kind, text) TO authenticated;

-- Admin: clients overview
CREATE OR REPLACE FUNCTION public.admin_clients()
RETURNS TABLE (id uuid, full_name text, age int, whatsapp text, email text, created_at timestamptz, completed_count bigint, last_visit timestamptz, rewards_available bigint, rewards_used bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acesso negado.'; END IF;
  RETURN QUERY
  SELECT p.id, p.full_name, p.age, p.whatsapp, p.email, p.created_at,
    (SELECT count(*) FROM public.appointments a WHERE a.client_id = p.id AND a.status = 'completed'),
    (SELECT max(a.start_at) FROM public.appointments a WHERE a.client_id = p.id AND a.status = 'completed'),
    (SELECT count(*) FROM public.loyalty_rewards r WHERE r.client_id = p.id AND r.status = 'available'),
    (SELECT count(*) FROM public.loyalty_rewards r WHERE r.client_id = p.id AND r.status = 'used')
  FROM public.profiles p
  WHERE NOT public.has_role(p.id, 'admin')
  ORDER BY p.full_name;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_clients() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_clients() TO authenticated;