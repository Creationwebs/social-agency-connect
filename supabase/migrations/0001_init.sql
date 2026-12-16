-- Social Agency Connect: esquema inicial (fase 1)
-- Cada fila pertenece a una agencia. Las políticas RLS solo dejan ver
-- y cambiar datos de las agencias de las que el usuario es miembro.

create extension if not exists pgcrypto;

-- Agencias y miembros ------------------------------------------------------

create table public.agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.agency_members (
  agency_id uuid not null references public.agencies (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'editor'
    check (role in ('owner', 'admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (agency_id, user_id)
);

create index agency_members_user_idx on public.agency_members (user_id);

-- security definer para que las políticas no se llamen a sí mismas
create or replace function public.is_agency_member(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.agency_members m
    where m.agency_id = target and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_agency_admin(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.agency_members m
    where m.agency_id = target
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  );
$$;

-- Crea una agencia y deja al usuario actual como dueño
create or replace function public.create_agency(agency_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  insert into public.agencies (name) values (agency_name) returning id into new_id;
  insert into public.agency_members (agency_id, user_id, role)
    values (new_id, auth.uid(), 'owner');
  return new_id;
end;
$$;

revoke execute on function public.create_agency(text) from anon;

alter table public.agencies enable row level security;
alter table public.agency_members enable row level security;

create policy "miembros ven su agencia" on public.agencies
  for select using (public.is_agency_member(id));
create policy "admins editan su agencia" on public.agencies
  for update using (public.is_agency_admin(id));

create policy "miembros ven a sus compañeros" on public.agency_members
  for select using (public.is_agency_member(agency_id));
create policy "admins gestionan miembros" on public.agency_members
  for all using (public.is_agency_admin(agency_id))
  with check (public.is_agency_admin(agency_id));

-- Clientes -----------------------------------------------------------------

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  name text not null,
  website text,
  notes text,
  created_at timestamptz not null default now()
);

create index clients_agency_idx on public.clients (agency_id);

-- Cuentas sociales y publicitarias conectadas ------------------------------

create table public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  platform text not null check (platform in (
    'facebook', 'instagram', 'google_business', 'youtube', 'tiktok',
    'meta_ads', 'google_ads', 'tiktok_ads'
  )),
  external_id text not null,
  display_name text,
  status text not null default 'connected'
    check (status in ('connected', 'expired', 'revoked', 'error')),
  connected_at timestamptz not null default now(),
  unique (platform, external_id, client_id)
);

create index social_accounts_client_idx on public.social_accounts (client_id);

-- Los tokens OAuth viven aparte y SIN políticas: solo el servidor,
-- con la service role key, puede leerlos. Se guardan cifrados por la app.
create table public.social_account_tokens (
  account_id uuid primary key references public.social_accounts (id) on delete cascade,
  access_token_encrypted text not null,
  refresh_token_encrypted text,
  scopes text[] not null default '{}',
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.social_account_tokens enable row level security;

-- Medios, campañas y publicaciones ------------------------------------------

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  storage_path text not null,
  kind text not null check (kind in ('image', 'video')),
  width int,
  height int,
  duration_seconds numeric,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  objective text check (objective in ('awareness', 'traffic', 'leads', 'sales', 'engagement')),
  kind text not null default 'organic' check (kind in ('organic', 'paid', 'mixed')),
  budget_cents bigint,
  currency text not null default 'USD',
  starts_at timestamptz,
  ends_at timestamptz,
  status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'active', 'paused', 'finished')),
  -- Proyección de retorno: valores que se capturan antes de lanzar
  projected jsonb,
  created_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  campaign_id uuid references public.campaigns (id) on delete set null,
  format text not null default 'post' check (format in ('post', 'reel', 'video', 'story', 'short')),
  caption text,
  media_ids uuid[] not null default '{}',
  status text not null default 'draft'
    check (status in ('draft', 'pending_approval', 'scheduled', 'publishing', 'published', 'failed')),
  scheduled_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index posts_schedule_idx on public.posts (agency_id, scheduled_at);

-- Una fila por canal donde sale cada publicación
create table public.post_targets (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  social_account_id uuid not null references public.social_accounts (id) on delete cascade,
  caption_override text,
  status text not null default 'pending'
    check (status in ('pending', 'publishing', 'published', 'failed')),
  external_post_id text,
  published_at timestamptz,
  error text,
  unique (post_id, social_account_id)
);

-- Políticas comunes: miembros leen y escriben lo de su agencia --------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'clients', 'social_accounts', 'media_assets', 'campaigns', 'posts', 'post_targets'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "miembros leen" on public.%I for select using (public.is_agency_member(agency_id))', t);
    execute format(
      'create policy "miembros crean" on public.%I for insert with check (public.is_agency_member(agency_id))', t);
    execute format(
      'create policy "miembros editan" on public.%I for update using (public.is_agency_member(agency_id)) with check (public.is_agency_member(agency_id))', t);
    execute format(
      'create policy "admins borran" on public.%I for delete using (public.is_agency_admin(agency_id))', t);
  end loop;
end;
$$;

-- Almacenamiento de medios: bucket privado, carpeta por agencia -------------
-- Ruta esperada: <agency_id>/<client_id>/<archivo>

insert into storage.buckets (id, name, public)
values ('media', 'media', false)
on conflict (id) do nothing;

create policy "miembros leen medios" on storage.objects
  for select using (
    bucket_id = 'media'
    and public.is_agency_member(((storage.foldername(name))[1])::uuid)
  );

create policy "miembros suben medios" on storage.objects
  for insert with check (
    bucket_id = 'media'
    and public.is_agency_member(((storage.foldername(name))[1])::uuid)
  );

create policy "admins borran medios" on storage.objects
  for delete using (
    bucket_id = 'media'
    and public.is_agency_admin(((storage.foldername(name))[1])::uuid)
  );
