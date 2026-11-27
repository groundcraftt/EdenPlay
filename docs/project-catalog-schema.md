# Project catalogue schema plan

This frontend currently reads temporary sample data through `projectRepository`.
No Supabase credentials, environment variables, or network connection are configured.

## `services`

- `id` uuid primary key
- `slug` text unique not null
- `number` text not null
- `title` text not null
- `description` text not null
- `image_url` text nullable
- `category` text not null (`sports` or `learning`)
- `created_at` timestamptz default now()

## `projects`

- `id` uuid primary key
- `service_id` uuid references `services(id)`
- `title` text not null
- `category` text not null
- `location` text nullable
- `created_at` timestamptz default now()

## `project_images`

- `id` uuid primary key
- `project_id` uuid references `projects(id)` on delete cascade
- `image_url` text not null
- `sort_order` integer default 0
- `alt_text` text nullable
- `created_at` timestamptz default now()

The future repository implementation should return the same `Project` shape used by
the UI, including an ordered `images` array, so the components do not need to change
when the temporary source is replaced with Supabase queries.
