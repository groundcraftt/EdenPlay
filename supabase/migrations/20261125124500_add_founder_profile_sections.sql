-- Apply manually in Supabase SQL Editor after the Who We Are management migration.
do $$
begin
  if to_regclass('public.team_members') is null then
    raise exception 'Required table public.team_members does not exist. Apply the Who We Are management migration first.';
  end if;
end;
$$;

alter table public.team_members
  add column if not exists qualifications text,
  add column if not exists areas_of_interest text;

update public.team_members
set
  qualifications = case
    when btrim(coalesce(qualifications, '')) = '' then btrim(coalesce(
      substring(introduction from '(?is)Education\s*&\s*Qualifications\s*:\s*(.*?)(?:\s*Areas?\s+of\s+Interest\s*:|$)'),
      ''
    ))
    else qualifications
  end,
  areas_of_interest = case
    when btrim(coalesce(areas_of_interest, '')) = '' then btrim(coalesce(
      substring(introduction from '(?is)Areas?\s+of\s+Interest\s*:\s*(.*)$'),
      ''
    ))
    else areas_of_interest
  end,
  introduction = btrim(regexp_replace(
    introduction,
    '(?is)\s*(Education\s*&\s*Qualifications|Areas?\s+of\s+Interest)\s*:.*$',
    '',
    'g'
  ))
where member_type in ('founder', 'co-founder')
  and introduction ~* '(Education\s*&\s*Qualifications\s*:|Areas?\s+of\s+Interest\s*:)';

notify pgrst, 'reload schema';
