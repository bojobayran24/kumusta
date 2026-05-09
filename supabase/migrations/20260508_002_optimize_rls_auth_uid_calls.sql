drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy"
  on public.profiles
  for select
  using (
    (select auth.uid()) = id
    or exists (
      select 1
      from public.circle_members viewer
      join public.circle_members subject
        on viewer.circle_id = subject.circle_id
      where viewer.user_id = (select auth.uid())
        and subject.user_id = profiles.id
    )
  );

drop policy if exists "profiles_insert_policy" on public.profiles;
create policy "profiles_insert_policy"
  on public.profiles
  for insert
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_policy" on public.profiles;
create policy "profiles_update_policy"
  on public.profiles
  for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "circles_insert_policy" on public.circles;
create policy "circles_insert_policy"
  on public.circles
  for insert
  with check ((select auth.uid()) = owner_id);

drop policy if exists "circle_members_delete_policy" on public.circle_members;
create policy "circle_members_delete_policy"
  on public.circle_members
  for delete
  using (
    public.is_circle_owner(circle_id)
    or ((select auth.uid()) = user_id and role <> 'owner')
  );