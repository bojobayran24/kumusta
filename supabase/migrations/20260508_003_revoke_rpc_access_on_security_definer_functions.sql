revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_new_circle() from public, anon, authenticated;
revoke execute on function public.is_circle_member(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.is_circle_owner(uuid, uuid) from public, anon, authenticated;