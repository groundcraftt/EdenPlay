# EdenPlay admin Supabase plan

Supabase is not configured in this project. The admin UI is therefore a protected
frontend scaffold only; it does not authenticate, upload, save drafts, publish, or
delete data.

## Tables

- `profiles`: `id` references `auth.users.id`, display name, created timestamp
- `user_roles`: `user_id`, role (`admin` or `editor`), created timestamp
- `services`: service catalogue records and publication status
- `projects`: project title, description, category, location, cover image id, status
- `project_images`: project id, storage path, public URL, alt text, caption, sort order
- `products`: product name, category, description, features, specifications, status
- `product_images`: product id, storage path, public URL, alt text, caption, sort order
- `site_content`: keyed website section content with draft and published values
- `site_settings`: keyed contact, social and general website settings
- `company_letterhead_settings`: keyed company letterhead settings, stored independently from public site settings

## Security requirements

1. Enable RLS on every table.
2. Allow public reads only for rows marked `published`.
3. Allow inserts, updates, publishing and deletes only when the authenticated user
   has an `admin` or explicitly permitted `editor` role in `user_roles`.
4. Keep the service-role key server-side; never ship it to the browser.
5. Store image files in private or controlled buckets and use storage policies that
   match the database role policies.
6. Delete a database image row and its storage object together through a trusted
   server-side operation, with confirmation and failure handling.
7. Record `updated_by`, `updated_at` and publication events for auditability.

The frontend repository in `src/services/adminRepository.ts` is the adapter seam for
Supabase Auth, PostgreSQL and Storage implementations.
