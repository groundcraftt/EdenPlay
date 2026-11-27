# GroundCraft Supabase content import plan

The public catalogue currently has presentation data in `src/data/catalog.ts`. It must not be treated as confirmed database content or imported automatically.

Before importing, export `public.services`, `public.projects`, `public.project_images`, `public.products`, and `public.product_images` from Supabase. Import only records whose stable `slug` does not already exist. Map projects to services by service slug, preserve product `description`, `specifications`, category and image order, and upload image files to the appropriate Storage bucket before inserting image metadata.

Validation checklist:

1. Confirm the admin user has `profiles.role = 'admin'`.
2. Apply the existing grants/RLS migrations in Supabase SQL Editor.
3. Check the existing rows by slug before each insert; never truncate or reset tables.
4. Verify Storage uploads and metadata rows separately.
5. Verify the public site reads the imported published rows before removing or changing any local fallback data.

This is a plan only. No import SQL is executed and no static sample records are inserted automatically.
