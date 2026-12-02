-- Preserve the existing Corr. Add value when initializing the independent letterhead settings.
insert into public.company_letterhead_settings (setting_key, setting_value)
select 'corr_add', source.setting_value
from (
  select setting_value
  from public.site_settings
  where lower(btrim(setting_key)) in ('corr. add', 'corr_add')
  order by case when setting_key = 'Corr. Add' then 0 else 1 end, setting_key
  limit 1
) as source
on conflict (setting_key) do nothing;
