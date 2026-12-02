create table if not exists public.company_letterhead_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists company_letterhead_settings_set_updated_at on public.company_letterhead_settings;
create trigger company_letterhead_settings_set_updated_at before update on public.company_letterhead_settings
for each row execute function public.set_updated_at();

alter table public.company_letterhead_settings enable row level security;

grant select on table public.company_letterhead_settings to anon, service_role;
grant select, insert, update, delete on table public.company_letterhead_settings to authenticated;

drop policy if exists company_letterhead_settings_public_read on public.company_letterhead_settings;
create policy company_letterhead_settings_public_read on public.company_letterhead_settings
for select to anon, authenticated using (true);

drop policy if exists company_letterhead_settings_admin_write on public.company_letterhead_settings;
create policy company_letterhead_settings_admin_write on public.company_letterhead_settings
for all to authenticated
using (public.is_admin_or_editor())
with check (public.is_admin_or_editor());

insert into public.company_letterhead_settings (setting_key, setting_value)
select setting_key, setting_value
from public.site_settings
where setting_key in (
  'company_name',
  'letterhead_tagline',
  'address',
  'phone',
  'email',
  'website_url',
  'letterhead_logo_path'
)
on conflict (setting_key) do nothing;

notify pgrst, 'reload schema';
