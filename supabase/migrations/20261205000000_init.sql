-- GABAHSIAGA-ID — skema awal Supabase (PostgreSQL)
--
-- Jalankan lewat Supabase CLI (`supabase db push`) atau SQL Editor.
-- Skema mengikuti ARCHITECTURE.md §4–§5:
--   * konfigurasi risiko/kriteria/tarif ber-versi,
--   * audit log append-only,
--   * RLS per peran + fasilitas,
--   * transisi status lewat RPC `transition_request`.
--
-- Catatan: `auth.users` disediakan Supabase. Tabel `public.users` menautkan
-- profil aplikasi ke akun auth lewat `auth_user_id` (boleh null selama impor).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enum
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('petani', 'gapoktan', 'operator', 'admin', 'pemantau');

create type public.request_status as enum (
  'draft',
  'diajukan',
  'menunggu_penerimaan',
  'diterima',
  'dinilai',
  'terjadwal',
  'terkonfirmasi',
  'daftar_tunggu',
  'berjalan',
  'selesai',
  'terlewati',
  'dibatalkan'
);

create type public.risk_level as enum ('TINGGI', 'SEDANG', 'RENDAH');

create type public.cycle_status as enum ('RENCANA', 'BERJALAN', 'SELESAI', 'DIBATALKAN');

create type public.offer_outcome as enum ('menunggu', 'diterima', 'ditolak', 'kedaluwarsa');

-- ---------------------------------------------------------------------------
-- Helper: updated_at
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Master data
-- ---------------------------------------------------------------------------

create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  adm4_code text not null,
  address text,
  operating_hours jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.machines (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references public.facilities(id) on delete cascade,
  name text not null,
  capacity_kg numeric(12, 2) not null check (capacity_kg > 0),
  cycle_hours_default numeric(6, 2) not null check (cycle_hours_default > 0),
  min_load_kg numeric(12, 2) not null default 0 check (min_load_kg >= 0),
  max_moisture_gap_pct numeric(5, 2) not null default 2 check (max_moisture_gap_pct >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gapoktans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  village text not null,
  adm4_code text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  phone text not null unique check (phone ~ '^08[0-9]{8,12}$'),
  role public.user_role not null,
  gapoktan_id uuid references public.gapoktans(id) on delete set null,
  facility_id uuid references public.facilities(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.farmers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  name text not null,
  phone text not null unique check (phone ~ '^08[0-9]{8,12}$'),
  gapoktan_id uuid references public.gapoktans(id) on delete set null,
  adm4_code text not null,
  land_area_ha numeric(8, 3),
  typical_harvest_kg numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tariffs (
  id uuid primary key default gen_random_uuid(),
  version integer not null unique,
  per_kg_idr numeric(12, 2) not null check (per_kg_idr >= 0),
  active_from timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);

create table public.small_farmer_criteria (
  id uuid primary key default gen_random_uuid(),
  period_id text not null,
  version integer not null,
  max_land_area_ha numeric(8, 3),
  max_harvest_kg numeric(12, 2),
  decided_by text not null,
  published_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now(),
  unique (period_id, version),
  check (max_land_area_ha is not null or max_harvest_kg is not null)
);

create table public.risk_config (
  id uuid primary key default gen_random_uuid(),
  version integer not null unique,
  moist_high_pct numeric(5, 2) not null,
  moist_med_pct numeric(5, 2) not null,
  hours_high numeric(6, 2) not null,
  hours_med numeric(6, 2) not null,
  active_from timestamptz not null default now(),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  check (moist_high_pct > moist_med_pct),
  check (hours_high > hours_med),
  check (moist_med_pct >= 0),
  check (hours_med >= 0)
);

-- Hanya satu konfigurasi risiko aktif pada satu waktu.
create unique index risk_config_single_active
  on public.risk_config (active)
  where active;

-- ---------------------------------------------------------------------------
-- Verifikasi petani kecil
-- ---------------------------------------------------------------------------

create table public.small_farmer_verifications (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references public.farmers(id) on delete cascade,
  criteria_id uuid not null references public.small_farmer_criteria(id),
  is_small boolean not null,
  verified_by uuid not null references public.users(id),
  recorded_by uuid references public.users(id),
  note text,
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (farmer_id, criteria_id)
);

-- ---------------------------------------------------------------------------
-- Permohonan & penerimaan
-- ---------------------------------------------------------------------------

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^GS-[0-9]{4}-[0-9]{4,}$'),
  farmer_id uuid not null references public.farmers(id),
  facility_id uuid not null references public.facilities(id),
  field_adm4 text not null,
  harvest_plan_at timestamptz not null,
  est_weight_kg numeric(12, 2) not null check (est_weight_kg > 0),
  ready_at timestamptz not null,
  service_needs text[] not null default '{}'::text[],
  assisted_by uuid references public.users(id) on delete set null,
  status public.request_status not null default 'draft',
  est_cost_idr numeric(14, 2) not null default 0 check (est_cost_idr >= 0),
  created_by uuid references public.users(id) on delete set null,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ready_at >= harvest_plan_at)
);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.requests(id) on delete cascade,
  arrived_at timestamptz not null,
  harvest_done_at timestamptz not null,
  actual_weight_kg numeric(12, 2) not null check (actual_weight_kg > 0),
  moisture_pct numeric(5, 2) not null check (moisture_pct between 0 and 60),
  sample_note text,
  device_id text,
  recorded_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (harvest_done_at <= arrived_at)
);

create table public.risk_assessments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  risk public.risk_level not null,
  reasons text[] not null default '{}'::text[],
  config_version integer not null,
  computed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Siklus, jadwal, daftar tunggu
-- ---------------------------------------------------------------------------

create table public.cycles (
  id uuid primary key default gen_random_uuid(),
  machine_id uuid not null references public.machines(id) on delete cascade,
  planned_start timestamptz not null,
  planned_end timestamptz not null,
  status public.cycle_status not null default 'RENCANA',
  load_kg numeric(12, 2) not null default 0 check (load_kg >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (planned_end > planned_start)
);

create table public.cycle_items (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.cycles(id) on delete cascade,
  request_id uuid not null references public.requests(id) on delete cascade,
  rank_at_plan integer,
  weight_kg numeric(12, 2) not null check (weight_kg > 0),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (cycle_id, request_id)
);

create table public.schedule_changes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  from_cycle uuid references public.cycles(id) on delete set null,
  to_cycle uuid references public.cycles(id) on delete set null,
  reason text not null check (length(trim(reason)) > 0),
  by_user uuid references public.users(id) on delete set null,
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.slot_offers (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.cycles(id) on delete cascade,
  released_at timestamptz not null default now(),
  offered_to_request_id uuid references public.requests(id) on delete set null,
  offered_at timestamptz,
  ttl_at timestamptz,
  outcome public.offer_outcome not null default 'menunggu',
  responded_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.dry_runs (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid references public.cycles(id) on delete set null,
  request_id uuid not null references public.requests(id) on delete cascade,
  started_at timestamptz not null,
  finished_at timestamptz,
  final_weight_kg numeric(12, 2),
  final_moisture_pct numeric(5, 2),
  target_moisture_pct numeric(5, 2),
  created_at timestamptz not null default now(),
  check (finished_at is null or finished_at >= started_at)
);

create table public.quality_samples (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  before_yellow_pct numeric(5, 2),
  after_yellow_pct numeric(5, 2),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Cuaca, notifikasi, jejak
-- ---------------------------------------------------------------------------

create table public.weather_snapshots (
  id uuid primary key default gen_random_uuid(),
  adm4_code text not null,
  fetched_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb,
  valid_from timestamptz,
  valid_to timestamptz,
  created_at timestamptz not null default now()
);

create table public.weather_alerts (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.requests(id) on delete cascade,
  adm4_code text not null,
  window_start timestamptz not null,
  window_end timestamptz not null,
  kind text not null default 'hujan',
  reviewed_by uuid references public.users(id) on delete set null,
  reviewed_at timestamptz,
  action_note text,
  created_at timestamptz not null default now(),
  check (window_end > window_start)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  phone text,
  channel text not null default 'wa_link',
  template text not null,
  payload jsonb not null default '{}'::jsonb,
  sent_at timestamptz,
  status text not null default 'menunggu',
  created_at timestamptz not null default now()
);

create table public.request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  type text not null,
  actor text,
  actor_id uuid references public.users(id) on delete set null,
  at timestamptz not null default now(),
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  before jsonb,
  after jsonb,
  reason text,
  at timestamptz not null default now(),
  ip inet,
  created_at timestamptz not null default now()
);

create table public.net_return_samples (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  local_price_gkp numeric(14, 2),
  local_price_gkg numeric(14, 2),
  cost_drying_idr numeric(14, 2),
  cost_transport_idr numeric(14, 2),
  note text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indeks
-- ---------------------------------------------------------------------------

create index requests_status_facility_idx on public.requests (status, facility_id);
create index requests_farmer_idx on public.requests (farmer_id, created_at desc);
create index receipts_request_idx on public.receipts (request_id);
create index risk_assessments_request_idx on public.risk_assessments (request_id, computed_at desc);
create index cycles_machine_start_idx on public.cycles (machine_id, planned_start);
create index cycle_items_request_idx on public.cycle_items (request_id);
create index weather_snapshots_adm4_idx on public.weather_snapshots (adm4_code, fetched_at desc);
create index weather_alerts_adm4_idx on public.weather_alerts (adm4_code, window_start);
create index request_events_request_idx on public.request_events (request_id, at);
create index notifications_phone_idx on public.notifications (phone, created_at desc);
create index audit_log_entity_idx on public.audit_log (entity, entity_id, at desc);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'facilities', 'machines', 'gapoktans', 'users', 'farmers',
    'requests', 'receipts', 'cycles'
  ]
  loop
    execute format(
      'create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      table_name,
      table_name
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Audit log: append-only
-- ---------------------------------------------------------------------------

create or replace function public.prevent_audit_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'audit_log bersifat append-only';
end;
$$;

create trigger audit_log_no_update
  before update or delete on public.audit_log
  for each row execute function public.prevent_audit_mutation();

revoke update, delete on public.audit_log from authenticated, anon, public;

-- ---------------------------------------------------------------------------
-- Helper RLS
-- ---------------------------------------------------------------------------

create or replace function public.current_app_user_id()
returns uuid
language sql
stable
security definer
set search_path = public, auth
as $$
  select id
  from public.users
  where auth_user_id = auth.uid() and active
  limit 1;
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public, auth
as $$
  select role
  from public.users
  where auth_user_id = auth.uid() and active
  limit 1;
$$;

create or replace function public.current_gapoktan_id()
returns uuid
language sql
stable
security definer
set search_path = public, auth
as $$
  select gapoktan_id
  from public.users
  where auth_user_id = auth.uid() and active
  limit 1;
$$;

create or replace function public.current_farmer_id()
returns uuid
language sql
stable
security definer
set search_path = public, auth
as $$
  select f.id
  from public.farmers f
  join public.users u on u.phone = f.phone
  where u.auth_user_id = auth.uid() and u.active
  limit 1;
$$;

create or replace function public.can_access_request(p_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.requests r
    where r.id = p_request_id
      and (
        public.current_user_role() in ('operator', 'admin')
        or r.created_by = public.current_app_user_id()
        or r.assisted_by = public.current_app_user_id()
        or exists (
          select 1
          from public.farmers f
          where f.id = r.farmer_id
            and (
              f.user_id = public.current_app_user_id()
              or f.phone = (select phone from public.users where id = public.current_app_user_id())
              or (
                public.current_user_role() = 'gapoktan'
                and f.gapoktan_id = public.current_gapoktan_id()
              )
            )
        )
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- Transisi status terpusat (dipanggil server / RPC)
-- ---------------------------------------------------------------------------

create or replace function public.transition_request(
  p_request_id uuid,
  p_to public.request_status,
  p_actor uuid default public.current_app_user_id(),
  p_reason text default null,
  p_meta jsonb default '{}'::jsonb
)
returns public.requests
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_request public.requests;
  v_role public.user_role;
  v_name text;
  v_gapoktan uuid;
  v_allowed boolean := false;
  v_owns boolean := false;
begin
  select * into v_request
  from public.requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'request_not_found';
  end if;

  select role, name, gapoktan_id into v_role, v_name, v_gapoktan
  from public.users
  where id = p_actor and active;

  if v_role is null then
    raise exception 'actor_not_found';
  end if;

  select exists (
    select 1
    from public.farmers f
    where f.id = v_request.farmer_id
      and (
        f.user_id = p_actor
        or f.phone = (select phone from public.users where id = p_actor)
        or (v_role = 'gapoktan' and f.gapoktan_id = v_gapoktan)
      )
  ) into v_owns;

  if v_role = 'petani' and not v_owns then
    raise exception 'forbidden';
  end if;
  if v_role = 'gapoktan' and not (v_owns or v_request.assisted_by = p_actor) then
    raise exception 'forbidden';
  end if;
  if v_role not in ('petani', 'gapoktan', 'operator', 'admin') then
    raise exception 'forbidden';
  end if;

  v_allowed := case
    when v_role in ('petani', 'gapoktan') then
      p_to in ('dibatalkan', 'terkonfirmasi')
    when v_role in ('operator', 'admin') then
      case v_request.status
        when 'draft' then p_to in ('diajukan', 'dibatalkan')
        when 'diajukan' then p_to in ('menunggu_penerimaan', 'diterima', 'daftar_tunggu', 'dibatalkan')
        when 'menunggu_penerimaan' then p_to in ('diterima', 'dibatalkan')
        when 'diterima' then p_to in ('dinilai', 'dibatalkan')
        when 'dinilai' then p_to in ('terjadwal', 'daftar_tunggu', 'terlewati', 'dibatalkan')
        when 'terjadwal' then p_to in ('terkonfirmasi', 'daftar_tunggu', 'terlewati', 'dibatalkan')
        when 'terkonfirmasi' then p_to in ('berjalan', 'daftar_tunggu', 'dibatalkan')
        when 'daftar_tunggu' then p_to in ('terjadwal', 'dibatalkan')
        when 'berjalan' then p_to in ('selesai', 'terlewati')
        when 'terlewati' then p_to in ('dinilai', 'terjadwal', 'dibatalkan')
        else false
      end
    else false
  end;

  if not v_allowed then
    raise exception 'invalid_transition: % -> %', v_request.status, p_to;
  end if;

  if p_to = 'terlewati' and (p_reason is null or length(trim(p_reason)) = 0) then
    raise exception 'reason_required';
  end if;

  update public.requests
  set status = p_to
  where id = p_request_id
  returning * into v_request;

  insert into public.request_events (request_id, type, actor, actor_id, at, meta)
  values (
    p_request_id,
    p_to::text,
    v_name,
    p_actor,
    now(),
    coalesce(p_meta, '{}'::jsonb) || jsonb_build_object('reason', p_reason)
  );

  return v_request;
end;
$$;

revoke all on function public.transition_request(uuid, public.request_status, uuid, text, jsonb) from public;
grant execute on function public.transition_request(uuid, public.request_status, uuid, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Audit otomatis untuk perubahan permohonan
-- ---------------------------------------------------------------------------

create or replace function public.audit_request_change()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.audit_log (actor_id, action, entity, entity_id, before, after, at)
  values (
    public.current_app_user_id(),
    lower(tg_op),
    'requests',
    coalesce(new.id, old.id)::text,
    case when tg_op = 'INSERT' then null else to_jsonb(old) end,
    case when tg_op = 'DELETE' then null else to_jsonb(new) end,
    now()
  );
  return coalesce(new, old);
end;
$$;

create trigger requests_audit
  after insert or update or delete on public.requests
  for each row execute function public.audit_request_change();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.facilities enable row level security;
alter table public.machines enable row level security;
alter table public.gapoktans enable row level security;
alter table public.users enable row level security;
alter table public.farmers enable row level security;
alter table public.tariffs enable row level security;
alter table public.small_farmer_criteria enable row level security;
alter table public.risk_config enable row level security;
alter table public.small_farmer_verifications enable row level security;
alter table public.requests enable row level security;
alter table public.receipts enable row level security;
alter table public.risk_assessments enable row level security;
alter table public.cycles enable row level security;
alter table public.cycle_items enable row level security;
alter table public.schedule_changes enable row level security;
alter table public.slot_offers enable row level security;
alter table public.dry_runs enable row level security;
alter table public.quality_samples enable row level security;
alter table public.weather_snapshots enable row level security;
alter table public.weather_alerts enable row level security;
alter table public.notifications enable row level security;
alter table public.request_events enable row level security;
alter table public.audit_log enable row level security;
alter table public.net_return_samples enable row level security;

-- Master data
create policy "facilities read" on public.facilities
  for select to authenticated using (true);
create policy "facilities admin" on public.facilities
  for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "machines read" on public.machines
  for select to authenticated using (true);
create policy "machines admin" on public.machines
  for all to authenticated
  using (public.current_user_role() in ('admin', 'operator'))
  with check (public.current_user_role() in ('admin', 'operator'));

create policy "gapoktans read" on public.gapoktans
  for select to authenticated using (true);
create policy "gapoktans admin" on public.gapoktans
  for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "users self read" on public.users
  for select to authenticated
  using (id = public.current_app_user_id() or public.current_user_role() = 'admin');
create policy "users self update" on public.users
  for update to authenticated
  using (id = public.current_app_user_id() or public.current_user_role() = 'admin')
  with check (id = public.current_app_user_id() or public.current_user_role() = 'admin');
create policy "users admin insert" on public.users
  for insert to authenticated
  with check (public.current_user_role() = 'admin');
create policy "users admin delete" on public.users
  for delete to authenticated
  using (public.current_user_role() = 'admin');

create policy "farmers read" on public.farmers
  for select to authenticated
  using (
    public.current_user_role() in ('operator', 'admin')
    or user_id = public.current_app_user_id()
    or phone = (select phone from public.users where id = public.current_app_user_id())
    or (public.current_user_role() = 'gapoktan' and gapoktan_id = public.current_gapoktan_id())
  );
create policy "farmers insert" on public.farmers
  for insert to authenticated
  with check (
    public.current_user_role() in ('operator', 'admin')
    or user_id = public.current_app_user_id()
    or (public.current_user_role() = 'gapoktan' and gapoktan_id = public.current_gapoktan_id())
  );
create policy "farmers update" on public.farmers
  for update to authenticated
  using (
    public.current_user_role() in ('operator', 'admin')
    or user_id = public.current_app_user_id()
    or (public.current_user_role() = 'gapoktan' and gapoktan_id = public.current_gapoktan_id())
  )
  with check (
    public.current_user_role() in ('operator', 'admin')
    or user_id = public.current_app_user_id()
    or (public.current_user_role() = 'gapoktan' and gapoktan_id = public.current_gapoktan_id())
  );

create policy "tariffs read" on public.tariffs
  for select to authenticated using (true);
create policy "tariffs admin" on public.tariffs
  for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "criteria read" on public.small_farmer_criteria
  for select to authenticated using (true);
create policy "criteria admin" on public.small_farmer_criteria
  for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "risk config read" on public.risk_config
  for select to authenticated using (true);
create policy "risk config admin" on public.risk_config
  for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Verifikasi petani kecil
create policy "verifications read" on public.small_farmer_verifications
  for select to authenticated
  using (
    public.current_user_role() in ('operator', 'admin')
    or exists (
      select 1 from public.farmers f
      where f.id = farmer_id
        and (
          f.user_id = public.current_app_user_id()
          or f.phone = (select phone from public.users where id = public.current_app_user_id())
          or (public.current_user_role() = 'gapoktan' and f.gapoktan_id = public.current_gapoktan_id())
        )
    )
  );
create policy "verifications gapoktan insert" on public.small_farmer_verifications
  for insert to authenticated
  with check (
    public.current_user_role() in ('gapoktan', 'admin')
    and verified_by = public.current_app_user_id()
  );
create policy "verifications gapoktan update" on public.small_farmer_verifications
  for update to authenticated
  using (public.current_user_role() in ('gapoktan', 'admin'))
  with check (public.current_user_role() in ('gapoktan', 'admin'));

-- Permohonan
create policy "requests read" on public.requests
  for select to authenticated
  using (public.can_access_request(id));
create policy "requests insert" on public.requests
  for insert to authenticated
  with check (
    public.current_user_role() in ('operator', 'admin')
    or exists (
      select 1 from public.farmers f
      where f.id = farmer_id
        and (
          f.user_id = public.current_app_user_id()
          or f.phone = (select phone from public.users where id = public.current_app_user_id())
          or (public.current_user_role() = 'gapoktan' and f.gapoktan_id = public.current_gapoktan_id())
        )
    )
  );
create policy "requests operator update" on public.requests
  for update to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "receipts read" on public.receipts
  for select to authenticated
  using (public.can_access_request(request_id));
create policy "receipts operator write" on public.receipts
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "assessments read" on public.risk_assessments
  for select to authenticated
  using (public.can_access_request(request_id));
create policy "assessments operator write" on public.risk_assessments
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "cycles read" on public.cycles
  for select to authenticated
  using (
    public.current_user_role() in ('operator', 'admin')
    or exists (
      select 1
      from public.cycle_items ci
      where ci.cycle_id = id and public.can_access_request(ci.request_id)
    )
  );
create policy "cycles operator write" on public.cycles
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "cycle items read" on public.cycle_items
  for select to authenticated
  using (
    public.current_user_role() in ('operator', 'admin')
    or public.can_access_request(request_id)
  );
create policy "cycle items operator write" on public.cycle_items
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "schedule changes read" on public.schedule_changes
  for select to authenticated
  using (public.can_access_request(request_id));
create policy "schedule changes operator write" on public.schedule_changes
  for insert to authenticated
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "slot offers read" on public.slot_offers
  for select to authenticated
  using (
    public.current_user_role() in ('operator', 'admin')
    or (offered_to_request_id is not null and public.can_access_request(offered_to_request_id))
  );
create policy "slot offers operator write" on public.slot_offers
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "dry runs read" on public.dry_runs
  for select to authenticated
  using (public.can_access_request(request_id));
create policy "dry runs operator write" on public.dry_runs
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "quality samples read" on public.quality_samples
  for select to authenticated
  using (public.can_access_request(request_id));
create policy "quality samples operator write" on public.quality_samples
  for all to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

-- Cuaca
create policy "weather snapshots read" on public.weather_snapshots
  for select to authenticated
  using (public.current_user_role() in ('operator', 'admin'));
create policy "weather alerts read" on public.weather_alerts
  for select to authenticated
  using (public.current_user_role() in ('operator', 'admin'));
create policy "weather alerts reviewed" on public.weather_alerts
  for update to authenticated
  using (public.current_user_role() in ('operator', 'admin'))
  with check (public.current_user_role() in ('operator', 'admin'));

-- Notifikasi
create policy "notifications read" on public.notifications
  for select to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_app_user_id()
    or phone = (select phone from public.users where id = public.current_app_user_id())
  );
create policy "notifications operator write" on public.notifications
  for insert to authenticated
  with check (public.current_user_role() in ('operator', 'admin'));

-- Riwayat
create policy "request events read" on public.request_events
  for select to authenticated
  using (public.can_access_request(request_id));
create policy "request events operator write" on public.request_events
  for insert to authenticated
  with check (public.current_user_role() in ('operator', 'admin'));

create policy "audit log read" on public.audit_log
  for select to authenticated
  using (public.current_user_role() in ('admin', 'pemantau'));

create policy "net return read" on public.net_return_samples
  for select to authenticated
  using (public.current_user_role() in ('admin', 'pemantau'));
create policy "net return admin" on public.net_return_samples
  for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ---------------------------------------------------------------------------
-- Tautkan akun Supabase Auth ke profil berdasarkan nomor HP
-- ---------------------------------------------------------------------------

create or replace function public.link_auth_user_by_phone()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_phone text;
begin
  v_phone := regexp_replace(coalesce(new.phone, ''), '\D', '', 'g');
  if v_phone like '62%' then
    v_phone := '0' || substr(v_phone, 3);
  elsif v_phone like '8%' then
    v_phone := '0' || v_phone;
  end if;

  if v_phone <> '' then
    update public.users
    set auth_user_id = new.id
    where phone = v_phone and auth_user_id is null;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_link_phone
  after insert or update of phone on auth.users
  for each row execute function public.link_auth_user_by_phone();
