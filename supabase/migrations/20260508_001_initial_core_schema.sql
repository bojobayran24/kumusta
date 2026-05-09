create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_length check (username is null or char_length(username) between 3 and 24),
  constraint profiles_username_format check (username is null or username ~ '^[A-Za-z0-9_]+$')
);

create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint circles_name_length check (char_length(name) between 1 and 80)
);

create table if not exists public.circle_members (
  circle_id uuid not null references public.circles (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  role text not null default 'member',
  primary key (circle_id, user_id),
  constraint circle_members_role_check check (role in ('owner', 'member'))
);

create index if not exists idx_profiles_username on public.profiles (username);
create index if not exists idx_circles_owner_id on public.circles (owner_id);
create index if not exists idx_circle_members_user_id on public.circle_members (user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    null,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create or replace function public.handle_new_circle()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.circle_members (circle_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (circle_id, user_id) do nothing;

  return new;
end;
$$;

create or replace function public.is_circle_member(target_circle_id uuid, target_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.circle_members
    where circle_id = target_circle_id
      and user_id = target_user_id
  );
$$;

create or replace function public.is_circle_owner(target_circle_id uuid, target_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.circles
    where id = target_circle_id
      and owner_id = target_user_id
  );
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

drop trigger if exists on_circle_created on public.circles;
create trigger on_circle_created
  after insert on public.circles
  for each row execute procedure public.handle_new_circle();

alter table public.profiles enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;

drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy"
  on public.profiles
  for select
  using (
    auth.uid() = id
    or exists (
      select 1
      from public.circle_members viewer
      join public.circle_members subject
        on viewer.circle_id = subject.circle_id
      where viewer.user_id = auth.uid()
        and subject.user_id = profiles.id
    )
  );

drop policy if exists "profiles_insert_policy" on public.profiles;
create policy "profiles_insert_policy"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_policy" on public.profiles;
create policy "profiles_update_policy"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "circles_select_policy" on public.circles;
create policy "circles_select_policy"
  on public.circles
  for select
  using (public.is_circle_member(id));

drop policy if exists "circles_insert_policy" on public.circles;
create policy "circles_insert_policy"
  on public.circles
  for insert
  with check (auth.uid() = owner_id);

drop policy if exists "circles_update_policy" on public.circles;
create policy "circles_update_policy"
  on public.circles
  for update
  using (public.is_circle_owner(id))
  with check (public.is_circle_owner(id));

drop policy if exists "circles_delete_policy" on public.circles;
create policy "circles_delete_policy"
  on public.circles
  for delete
  using (public.is_circle_owner(id));

drop policy if exists "circle_members_select_policy" on public.circle_members;
create policy "circle_members_select_policy"
  on public.circle_members
  for select
  using (public.is_circle_member(circle_id));

drop policy if exists "circle_members_insert_policy" on public.circle_members;
create policy "circle_members_insert_policy"
  on public.circle_members
  for insert
  with check (public.is_circle_owner(circle_id));

drop policy if exists "circle_members_delete_policy" on public.circle_members;
create policy "circle_members_delete_policy"
  on public.circle_members
  for delete
  using (
    public.is_circle_owner(circle_id)
    or (auth.uid() = user_id and role <> 'owner')
  );