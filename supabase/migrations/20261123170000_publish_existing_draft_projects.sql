-- Publish the existing draft projects as requested.
-- New projects created later can still remain drafts.
update public.projects
set is_published = true
where is_published = false;
