-- Additive Who We Are content management support.
-- Apply manually in Supabase SQL Editor. This migration is not run by the app.

do $$
begin
  if to_regclass('public.site_content') is null then
    raise exception 'Required table public.site_content does not exist. Apply the GroundCraft schema migration first.';
  end if;
end;
$$;

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  slug text,
  member_type text not null default 'professional',
  name text not null,
  designation text not null default '',
  introduction text not null default '',
  image_path text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The legacy team_members schema already contains the profile fields.
-- These metadata columns are the only additions needed for this integration.
alter table public.team_members
  add column if not exists slug text,
  add column if not exists member_type text;

alter table public.site_content
  add column if not exists details text,
  add column if not exists who_we_are_seeded boolean;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'team_members'
      and column_name = 'id' and data_type = 'uuid'
  ) then
    raise exception 'Schema conflict: public.team_members.id must be uuid.';
  end if;

  if exists (
    select slug from public.team_members
    where slug is not null
    group by slug having count(*) > 1
  ) then
    raise exception 'Schema conflict: public.team_members contains duplicate non-null slugs. Resolve duplicates before applying this migration.';
  end if;
end;
$$;

create unique index if not exists team_members_slug_uidx
  on public.team_members (slug);
create index if not exists team_members_public_order_idx
  on public.team_members (is_published, member_type, sort_order, created_at);

alter table public.team_members enable row level security;
grant select on table public.team_members to anon, authenticated;
grant insert, update, delete on table public.team_members to authenticated;

insert into storage.buckets (id, name, public)
values ('website-images', 'website-images', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'team_members'
      and policyname = 'team_members_public_read_active'
  ) then
    execute 'create policy team_members_public_read_active on public.team_members
      for select to anon, authenticated
      using (is_published = true)';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'team_members'
      and policyname = 'team_members_admin_manage'
  ) then
    execute 'create policy team_members_admin_manage on public.team_members
      for all to authenticated
      using (public.is_admin())
      with check (public.is_admin())';
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.team_members'::regclass
      and tgname = 'team_members_updated_at'
      and not tgisinternal
  ) then
    execute 'create trigger team_members_updated_at
      before update on public.team_members
      for each row execute function public.set_updated_at()';
  end if;
end;
$$;
