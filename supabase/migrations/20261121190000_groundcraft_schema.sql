-- GroundCraft Supabase schema
-- Apply manually in Supabase SQL Editor. This migration intentionally creates no users.

create extension if not exists pgcrypto;

-- The profiles table is managed separately and must already exist.
-- Expected columns: profiles.id uuid referencing auth.users(id), profiles.role text.
do $$
begin
  if to_regclass('public.profiles') is null then
    raise exception 'Required table public.profiles does not exist. Create it before running this migration.';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'id'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role'
  ) then
    raise exception 'Required columns public.profiles.id and public.profiles.role are missing.';
  end if;
end;
$$;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete restrict,
  title text not null,
  slug text not null unique,
  description text not null default '',
  location text not null default '',
  cover_image_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  caption text not null default '',
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  description text not null default '',
  specifications jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  caption text not null default '',
  alt_text text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  heading text not null default '',
  body text not null default '',
  image_path text,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists services_active_sort_idx on public.services (is_active, sort_order);
create index if not exists projects_service_published_idx on public.projects (service_id, is_published);
create index if not exists projects_published_created_idx on public.projects (is_published, created_at desc);
create index if not exists project_images_project_sort_idx on public.project_images (project_id, sort_order);
create index if not exists products_category_published_idx on public.products (category, is_published);
create index if not exists products_published_created_idx on public.products (is_published, created_at desc);
create index if not exists product_images_product_sort_idx on public.product_images (product_id, sort_order);
create index if not exists profiles_role_idx on public.profiles (role);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at before update on public.services
for each row execute function public.set_updated_at();
drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at before update on public.site_content
for each row execute function public.set_updated_at();
drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

-- SECURITY DEFINER avoids recursive RLS checks when policies verify admin access.
-- No client can call this function to change roles.
create or replace function public.is_admin_or_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin_or_editor() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin_or_editor() to authenticated;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.site_content enable row level security;
alter table public.site_settings enable row level security;

grant select on table public.services, public.projects, public.project_images, public.products, public.product_images, public.site_content, public.site_settings to anon;
grant select, insert, update, delete on table public.services, public.projects, public.project_images, public.products, public.product_images, public.site_content, public.site_settings to authenticated;

grant select on table public.profiles to authenticated;
drop policy if exists profiles_select_self_or_admin on public.profiles;
create policy profiles_select_self_or_admin on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

-- Public catalogue reads are limited to active/published content.
drop policy if exists services_public_read_active on public.services;
create policy services_public_read_active on public.services for select to anon, authenticated
using (is_active or public.is_admin_or_editor());
drop policy if exists services_admin_write on public.services;
create policy services_admin_write on public.services for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists projects_public_read_published on public.projects;
create policy projects_public_read_published on public.projects for select to anon, authenticated
using ((is_published and exists (select 1 from public.services s where s.id = service_id and s.is_active)) or public.is_admin_or_editor());
drop policy if exists projects_admin_write on public.projects;
create policy projects_admin_write on public.projects for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists project_images_public_read_published on public.project_images;
create policy project_images_public_read_published on public.project_images for select to anon, authenticated
using (exists (select 1 from public.projects p join public.services s on s.id = p.service_id where p.id = project_id and p.is_published and s.is_active) or public.is_admin_or_editor());
drop policy if exists project_images_admin_write on public.project_images;
create policy project_images_admin_write on public.project_images for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists products_public_read_published on public.products;
create policy products_public_read_published on public.products for select to anon, authenticated
using (is_published or public.is_admin_or_editor());
drop policy if exists products_admin_write on public.products;
create policy products_admin_write on public.products for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists product_images_public_read_published on public.product_images;
create policy product_images_public_read_published on public.product_images for select to anon, authenticated
using (exists (select 1 from public.products p where p.id = product_id and p.is_published) or public.is_admin_or_editor());
drop policy if exists product_images_admin_write on public.product_images;
create policy product_images_admin_write on public.product_images for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read on public.site_content for select to anon, authenticated
using (true);
drop policy if exists site_content_admin_write on public.site_content;
create policy site_content_admin_write on public.site_content for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select to anon, authenticated
using (true);
drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings for all to authenticated
using (public.is_admin_or_editor()) with check (public.is_admin_or_editor());

-- Public buckets serve only image files. Database writes remain admin/editor-only.
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true), ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists project_images_storage_public_read on storage.objects;
create policy project_images_storage_public_read on storage.objects for select to anon, authenticated
using (bucket_id = 'project-images');
drop policy if exists product_images_storage_public_read on storage.objects;
create policy product_images_storage_public_read on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');
drop policy if exists project_images_storage_admin_insert on storage.objects;
create policy project_images_storage_admin_insert on storage.objects for insert to authenticated
with check (bucket_id = 'project-images' and public.is_admin_or_editor());
drop policy if exists product_images_storage_admin_insert on storage.objects;
create policy product_images_storage_admin_insert on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and public.is_admin_or_editor());
drop policy if exists project_images_storage_admin_update on storage.objects;
create policy project_images_storage_admin_update on storage.objects for update to authenticated
using (bucket_id = 'project-images' and public.is_admin_or_editor()) with check (bucket_id = 'project-images' and public.is_admin_or_editor());
drop policy if exists product_images_storage_admin_update on storage.objects;
create policy product_images_storage_admin_update on storage.objects for update to authenticated
using (bucket_id = 'product-images' and public.is_admin_or_editor()) with check (bucket_id = 'product-images' and public.is_admin_or_editor());
drop policy if exists project_images_storage_admin_delete on storage.objects;
create policy project_images_storage_admin_delete on storage.objects for delete to authenticated
using (bucket_id = 'project-images' and public.is_admin_or_editor());
drop policy if exists product_images_storage_admin_delete on storage.objects;
create policy product_images_storage_admin_delete on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and public.is_admin_or_editor());

