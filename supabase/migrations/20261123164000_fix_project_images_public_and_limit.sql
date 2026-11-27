-- Restore public Projects access and enforce the existing project_images schema limit.

grant usage on schema public to anon, authenticated;

revoke all on function public.is_admin_or_editor() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin_or_editor() to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

grant select on table public.services, public.projects, public.project_images,
  public.products, public.product_images, public.site_content, public.site_settings
to anon;

grant select, insert, update, delete
on table public.services, public.projects, public.project_images,
  public.products, public.product_images, public.site_content, public.site_settings
to authenticated;

drop policy if exists projects_public_read_published on public.projects;
create policy projects_public_read_published on public.projects
for select to anon
using (is_published and exists (
  select 1 from public.services s
  where s.id = service_id and s.is_active
));

drop policy if exists projects_authenticated_read on public.projects;
create policy projects_authenticated_read on public.projects
for select to authenticated
using ((is_published and exists (
  select 1 from public.services s
  where s.id = service_id and s.is_active
)) or public.is_admin_or_editor());

drop policy if exists project_images_public_read_published on public.project_images;
create policy project_images_public_read_published on public.project_images
for select to anon
using (exists (
  select 1
  from public.projects p
  join public.services s on s.id = p.service_id
  where p.id = project_id and p.is_published and s.is_active
));

drop policy if exists project_images_authenticated_read on public.project_images;
create policy project_images_authenticated_read on public.project_images
for select to authenticated
using (exists (
  select 1
  from public.projects p
  join public.services s on s.id = p.service_id
  where p.id = project_id and p.is_published and s.is_active
) or public.is_admin_or_editor());

insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do update set public = true;

drop policy if exists project_images_storage_public_read on storage.objects;
create policy project_images_storage_public_read on storage.objects
for select to anon, authenticated
using (bucket_id = 'project-images');

create or replace function public.limit_project_images()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if (select count(*) from public.project_images where project_id = new.project_id) >= 5 then
    raise exception 'Maximum 5 project images allowed';
  end if;
  return new;
end;
$$;

drop trigger if exists project_images_limit_trigger on public.project_images;
create trigger project_images_limit_trigger
before insert on public.project_images
for each row execute function public.limit_project_images();
