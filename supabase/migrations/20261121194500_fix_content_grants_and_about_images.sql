-- Grants and About/Intro image storage support.
-- Apply manually in Supabase SQL Editor. No users or roles are created.

grant select on table public.services, public.projects, public.project_images, public.products, public.product_images, public.site_content, public.site_settings to anon;
grant select, insert, update, delete on table public.services, public.projects, public.project_images, public.products, public.product_images, public.site_content, public.site_settings to authenticated;

insert into storage.buckets (id, name, public)
values ('website-images', 'website-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists website_images_public_read on storage.objects;
create policy website_images_public_read on storage.objects
for select to anon, authenticated
using (bucket_id = 'website-images');

drop policy if exists website_images_admin_insert on storage.objects;
create policy website_images_admin_insert on storage.objects
for insert to authenticated
with check (bucket_id = 'website-images' and public.is_admin());

drop policy if exists website_images_admin_update on storage.objects;
create policy website_images_admin_update on storage.objects
for update to authenticated
using (bucket_id = 'website-images' and public.is_admin())
with check (bucket_id = 'website-images' and public.is_admin());

drop policy if exists website_images_admin_delete on storage.objects;
create policy website_images_admin_delete on storage.objects
for delete to authenticated
using (bucket_id = 'website-images' and public.is_admin());
