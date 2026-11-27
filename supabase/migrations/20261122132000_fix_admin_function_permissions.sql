-- Fix execution permissions for role helpers used inside RLS policies.
-- Additive only: does not alter tables, records, users, storage or existing policies.

create or replace function public.is_admin_or_editor()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin_or_editor() from public;
revoke all on function public.is_admin() from public;

-- Public RLS policies call is_admin_or_editor() for mixed anon/authenticated reads.
grant execute on function public.is_admin_or_editor() to anon, authenticated;

-- Admin-only profile checks and admin policies require authenticated users only.
grant execute on function public.is_admin() to authenticated;

grant usage on schema public to anon, authenticated;
grant select on table public.services, public.projects, public.project_images,
  public.products, public.product_images, public.site_content,
  public.site_settings
to anon;

grant select, insert, update, delete
on table public.services, public.projects, public.project_images,
  public.products, public.product_images, public.site_content,
  public.site_settings
to authenticated;
