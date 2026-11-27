-- Multiple images for website section content.
-- Apply manually in Supabase SQL Editor. No users or roles are created.

create table if not exists public.site_content_images (
  id uuid primary key default gen_random_uuid(),
  section_key text not null references public.site_content(section_key) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists site_content_images_section_sort_idx
on public.site_content_images (section_key, sort_order);

alter table public.site_content_images enable row level security;
grant select on table public.site_content_images to anon, authenticated;
grant insert, update, delete on table public.site_content_images to authenticated;

drop policy if exists site_content_images_public_read_intro on public.site_content_images;
create policy site_content_images_public_read_intro on public.site_content_images
for select to anon, authenticated
using (section_key = 'intro' or public.is_admin());

drop policy if exists site_content_images_admin_write on public.site_content_images;
create policy site_content_images_admin_write on public.site_content_images
for all to authenticated
using (public.is_admin())
with check (public.is_admin());


