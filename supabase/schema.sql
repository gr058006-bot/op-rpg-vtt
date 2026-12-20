-- OP RPG — Mesa Virtual (site externo) · schema v0.1 (Supabase/Postgres)
-- Rodar inteiro no SQL Editor de um projeto Supabase NOVO (op-rpg-vtt).
-- Papéis: gm (Mestre), player (jogador), spectator (espectador).
-- Mesa privada por convite; jogador edita só a própria ficha/token;
-- notas do Mestre em tabela separada, invisível para jogadores.
-- Idempotente o bastante para rodar de novo sem apagar dados:
-- usa "create table if not exists", "drop policy if exists" e
-- "on conflict do nothing" onde aplicável.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id),
  name text not null,
  description text not null default '',
  invite_code text not null unique default encode(gen_random_bytes(6), 'hex'),
  scene text not null default 'conves',
  grid_cols int not null default 16 check (grid_cols between 6 and 40),
  grid_rows int not null default 12 check (grid_rows between 6 and 40),
  round int not null default 1,
  turn_initiative_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.campaign_members (
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('gm', 'player', 'spectator')),
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

-- Notas privadas do Mestre: só o dono da mesa lê/escreve.
create table if not exists public.gm_notes (
  campaign_id uuid primary key references public.campaigns (id) on delete cascade,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id),
  campaign_id uuid references public.campaigns (id) on delete set null,
  name text not null default 'Sem nome',
  -- ficha inteira em JSON (atributos, perícias, ataques, técnicas,
  -- Haki, Akuma no Mi, equipamentos, condições, dados de vida rolados)
  sheet jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tokens (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  character_id uuid references public.characters (id) on delete cascade,
  label text not null default '',
  x int not null default 0,
  y int not null default 0,
  is_npc boolean not null default false,
  hp_current int,
  hp_max int,
  pp_current int,
  pp_max int,
  conditions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.initiative (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  character_id uuid references public.characters (id) on delete cascade,
  token_id uuid references public.tokens (id) on delete set null,
  label text not null default '',
  score int not null default 0,
  initiative_bonus int not null default 0,
  hp_current int,
  hp_max int,
  pp_current int,
  pp_max int,
  defense int,
  conditions jsonb not null default '[]'::jsonb,
  sort_order int not null default 0
);

create table if not exists public.rolls (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  character_id uuid references public.characters (id) on delete set null,
  label text not null default '',
  formula text not null,
  detail text not null default '',
  total int not null,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- Helpers de permissão -------------------------------------------------------
create or replace function public.is_member(cid uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.campaign_members
    where campaign_id = cid and user_id = auth.uid()
  );
$$;

create or replace function public.is_gm(cid uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.campaigns
    where id = cid and owner_id = auth.uid()
  );
$$;

create or replace function public.my_role(cid uuid)
returns text language sql security definer stable set search_path = public as $$
  select role from public.campaign_members
  where campaign_id = cid and user_id = auth.uid();
$$;

-- RLS ------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_members enable row level security;
alter table public.gm_notes enable row level security;
alter table public.characters enable row level security;
alter table public.tokens enable row level security;
alter table public.initiative enable row level security;
alter table public.rolls enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "perfil próprio" on public.profiles;
create policy "perfil próprio" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "perfis visíveis a membros" on public.profiles;
create policy "perfis visíveis a membros" on public.profiles
  for select using (auth.uid() is not null);

drop policy if exists "membros veem a mesa" on public.campaigns;
create policy "membros veem a mesa" on public.campaigns
  for select using (public.is_member(id) or owner_id = auth.uid());
drop policy if exists "dono cria mesa" on public.campaigns;
create policy "dono cria mesa" on public.campaigns
  for insert with check (owner_id = auth.uid());
drop policy if exists "mestre edita a mesa" on public.campaigns;
create policy "mestre edita a mesa" on public.campaigns
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "mestre apaga a mesa" on public.campaigns;
create policy "mestre apaga a mesa" on public.campaigns
  for delete using (owner_id = auth.uid());

drop policy if exists "membros veem membros" on public.campaign_members;
create policy "membros veem membros" on public.campaign_members
  for select using (public.is_member(campaign_id) or public.is_gm(campaign_id));
drop policy if exists "mestre gerencia membros" on public.campaign_members;
create policy "mestre gerencia membros" on public.campaign_members
  for all using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));
drop policy if exists "dono entra como mestre" on public.campaign_members;
create policy "dono entra como mestre" on public.campaign_members
  for insert with check (public.is_gm(campaign_id) and user_id = auth.uid());

drop policy if exists "só o mestre vê notas" on public.gm_notes;
create policy "só o mestre vê notas" on public.gm_notes
  for all using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));

drop policy if exists "dono e mesa veem ficha" on public.characters;
create policy "dono e mesa veem ficha" on public.characters
  for select using (
    owner_id = auth.uid()
    or (campaign_id is not null and public.is_member(campaign_id))
  );
drop policy if exists "dono cria ficha" on public.characters;
create policy "dono cria ficha" on public.characters
  for insert with check (owner_id = auth.uid());
drop policy if exists "dono ou mestre edita ficha" on public.characters;
create policy "dono ou mestre edita ficha" on public.characters
  for update using (
    owner_id = auth.uid()
    or (campaign_id is not null and public.is_gm(campaign_id))
  ) with check (
    owner_id = auth.uid()
    or (campaign_id is not null and public.is_gm(campaign_id))
  );
drop policy if exists "dono apaga ficha" on public.characters;
create policy "dono apaga ficha" on public.characters
  for delete using (owner_id = auth.uid());

drop policy if exists "membros veem tokens" on public.tokens;
create policy "membros veem tokens" on public.tokens
  for select using (public.is_member(campaign_id));
drop policy if exists "mestre ou dono do personagem move token" on public.tokens;
create policy "mestre ou dono do personagem move token" on public.tokens
  for all using (
    public.is_gm(campaign_id)
    or exists (
      select 1 from public.characters c
      where c.id = character_id and c.owner_id = auth.uid()
    )
  ) with check (
    public.is_gm(campaign_id)
    or exists (
      select 1 from public.characters c
      where c.id = character_id and c.owner_id = auth.uid()
    )
  );

drop policy if exists "membros veem iniciativa" on public.initiative;
create policy "membros veem iniciativa" on public.initiative
  for select using (public.is_member(campaign_id));
drop policy if exists "mestre gerencia iniciativa" on public.initiative;
create policy "mestre gerencia iniciativa" on public.initiative
  for all using (public.is_gm(campaign_id)) with check (public.is_gm(campaign_id));
drop policy if exists "jogador ajusta o próprio na iniciativa" on public.initiative;
create policy "jogador ajusta o próprio na iniciativa" on public.initiative
  for update using (
    exists (
      select 1 from public.characters c
      where c.id = character_id and c.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.characters c
      where c.id = character_id and c.owner_id = auth.uid()
    )
  );

drop policy if exists "membros veem rolagens" on public.rolls;
create policy "membros veem rolagens" on public.rolls
  for select using (
    user_id = auth.uid()
    or (campaign_id is not null and public.is_member(campaign_id))
  );
drop policy if exists "usuário rola" on public.rolls;
create policy "usuário rola" on public.rolls
  for insert with check (user_id = auth.uid());

drop policy if exists "membros veem chat" on public.chat_messages;
create policy "membros veem chat" on public.chat_messages
  for select using (public.is_member(campaign_id));
drop policy if exists "membros falam no chat" on public.chat_messages;
create policy "membros falam no chat" on public.chat_messages
  for insert with check (
    user_id = auth.uid()
    and public.is_member(campaign_id)
    and public.my_role(campaign_id) <> 'spectator'
  );

-- Grants: usuário logado acessa as tabelas; quem filtra é o RLS.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
grant execute on function public.is_member(uuid) to authenticated;
grant execute on function public.is_gm(uuid) to authenticated;
grant execute on function public.my_role(uuid) to authenticated;

-- Perfil criado automaticamente no cadastro.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Entrar numa mesa pelo código de convite (jogador não enxerga a mesa antes).
create or replace function public.join_campaign(code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  cid uuid;
begin
  if auth.uid() is null then
    raise exception 'faça login antes de entrar na mesa';
  end if;
  select id into cid from public.campaigns
  where invite_code = lower(trim(code));
  if cid is null then
    raise exception 'convite inválido';
  end if;
  insert into public.campaign_members (campaign_id, user_id, role)
  values (cid, auth.uid(), 'player')
  on conflict (campaign_id, user_id) do nothing;
  return cid;
end;
$$;

grant execute on function public.join_campaign(text) to authenticated;

-- Tempo real: publicar mudanças destas tabelas para os clientes da mesa.
do $$
begin
  begin
    alter publication supabase_realtime add table
      public.campaigns, public.campaign_members, public.characters,
      public.tokens, public.initiative, public.rolls, public.chat_messages;
  exception when duplicate_object then
    null; -- já estavam publicadas (rodar o schema de novo)
  end;
end $$;
