-- ============================================================================
-- 0005 — admin-only access rules
--
-- WHY
--   0001 gave every *authenticated* user full access to leads, posts,
--   site_settings and post images ("using (true)"). Public sign-up is ON in
--   Supabase Auth, so anyone could create an account with the public anon key
--   and then read, change or delete every enquiry. (Checked 3-4 Dec 2026:
--   only the two admin accounts below exist, so no stranger had signed up.)
--
-- WHAT THIS DOES
--   Admin rights now require the signed-in email to be on the list in
--   public.is_site_admin(). Anyone else who signs up gets nothing beyond what
--   a public visitor already has (submit the form, read published posts and
--   public settings, view post images).
--
-- TO ADD OR REMOVE AN ADMIN
--   Edit the email list in public.is_site_admin() and run that one statement.
--   The person must also have a login under Authentication > Users.
-- ============================================================================

create or replace function public.is_site_admin()
returns boolean
language sql
stable
as $$
  select coalesce(lower(auth.jwt() ->> 'email'), '') in (
    'pratik@adasglobuspro.com',
    'dixit.uncore@gmail.com'
  );
$$;

-- leads -----------------------------------------------------------------------
drop policy if exists "leads: admin can read" on public.leads;
create policy "leads: admin can read"
  on public.leads for select to authenticated using (public.is_site_admin());

drop policy if exists "leads: admin can update" on public.leads;
create policy "leads: admin can update"
  on public.leads for update to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "leads: admin can delete" on public.leads;
create policy "leads: admin can delete"
  on public.leads for delete to authenticated using (public.is_site_admin());

-- posts -----------------------------------------------------------------------
drop policy if exists "posts: admin full read" on public.posts;
create policy "posts: admin full read"
  on public.posts for select to authenticated using (public.is_site_admin());

-- A signed-in non-admin still sees published posts, like any visitor.
drop policy if exists "posts: signed-in reads published" on public.posts;
create policy "posts: signed-in reads published"
  on public.posts for select to authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

drop policy if exists "posts: admin writes" on public.posts;
create policy "posts: admin writes"
  on public.posts for insert to authenticated with check (public.is_site_admin());

drop policy if exists "posts: admin updates" on public.posts;
create policy "posts: admin updates"
  on public.posts for update to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "posts: admin deletes" on public.posts;
create policy "posts: admin deletes"
  on public.posts for delete to authenticated using (public.is_site_admin());

-- site_settings ---------------------------------------------------------------
-- "settings: public can read" is unchanged.
drop policy if exists "settings: admin can write" on public.site_settings;
create policy "settings: admin can write"
  on public.site_settings for all to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());

-- post images -----------------------------------------------------------------
-- "post-media: anyone can read" is unchanged.
drop policy if exists "post-media: admin can write" on storage.objects;
create policy "post-media: admin can write"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'post-media' and public.is_site_admin());

drop policy if exists "post-media: admin can update" on storage.objects;
create policy "post-media: admin can update"
  on storage.objects for update to authenticated
  using (bucket_id = 'post-media' and public.is_site_admin());

drop policy if exists "post-media: admin can delete" on storage.objects;
create policy "post-media: admin can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'post-media' and public.is_site_admin());
