-- Fix for admin role lookup after Supabase Auth sign-in.
-- Apply manually in Supabase SQL Editor. This does not create users or change roles.

grant select on table public.profiles to authenticated;

drop policy if exists profiles_select_self_or_admin on public.profiles;
create policy profiles_select_self_or_admin
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());
