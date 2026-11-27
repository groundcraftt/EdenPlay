alter table public.projects
  add column if not exists sort_order integer not null default 0;

with ranked_projects as (
  select
    p.id,
    (row_number() over (
      partition by p.service_id
      order by
        case
          when s.slug = 'cricket-grounds-turf' and p.slug = 'outdoor-sports-turf' then 0
          when s.slug = 'cricket-grounds-turf' and p.slug = 'cricket-training-ground' then 1
          else 2
        end,
        p.created_at desc,
        p.id
    ) - 1)::integer as display_order
  from public.projects p
  join public.services s on s.id = p.service_id
)
update public.projects p
set sort_order = ranked_projects.display_order
from ranked_projects
where p.id = ranked_projects.id;

create index if not exists projects_service_sort_order_idx
  on public.projects (service_id, sort_order, created_at desc);
