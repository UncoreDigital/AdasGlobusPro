-- ============================================================================
-- 0006 — scheduled posts & scheduled draft updates
--
-- WHY
--   0001 already supports future-dated `published_at` on `status = 'published'`
--   rows (RLS + lib/posts.ts hide them until `published_at <= now()`).
--
--   What 0001 could not express on its own is updating an *already-published*
--   post in draft and scheduling those edits to replace the live post at a
--   future timestamp without taking the live URL offline in the meantime.
--
-- WHAT THIS ADDS
--   1. `scheduled_at` (timestamptz) and `scheduled_draft` (jsonb) on public.posts
--   2. `public.apply_due_post_schedules()` — atomically promotes any due
--      scheduled drafts or staged updates whose `scheduled_at <= now()`.
-- ============================================================================

alter table public.posts
  add column if not exists scheduled_at timestamptz,
  add column if not exists scheduled_draft jsonb;

create index if not exists posts_scheduled_at_idx
  on public.posts (scheduled_at)
  where scheduled_at is not null;

create or replace function public.apply_due_post_schedules()
returns table(slug text)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  update public.posts p
  set
    title            = coalesce(nullif(p.scheduled_draft ->> 'title', ''), p.title),
    slug             = coalesce(nullif(p.scheduled_draft ->> 'slug', ''), p.slug),
    excerpt          = case
                         when p.scheduled_draft ? 'excerpt'
                           then coalesce(p.scheduled_draft ->> 'excerpt', '')
                         else p.excerpt
                       end,
    content          = case
                         when p.scheduled_draft ? 'content'
                           then coalesce(p.scheduled_draft ->> 'content', '')
                         else p.content
                       end,
    category         = coalesce(nullif(p.scheduled_draft ->> 'category', ''), p.category),
    author           = coalesce(nullif(p.scheduled_draft ->> 'author', ''), p.author),
    cover_url        = case
                         when p.scheduled_draft ? 'cover_url'
                           then nullif(p.scheduled_draft ->> 'cover_url', '')
                         else p.cover_url
                       end,
    cover_alt        = case
                         when p.scheduled_draft ? 'cover_alt'
                           then nullif(p.scheduled_draft ->> 'cover_alt', '')
                         else p.cover_alt
                       end,
    meta_title       = case
                         when p.scheduled_draft ? 'meta_title'
                           then nullif(p.scheduled_draft ->> 'meta_title', '')
                         else p.meta_title
                       end,
    meta_description = case
                         when p.scheduled_draft ? 'meta_description'
                           then nullif(p.scheduled_draft ->> 'meta_description', '')
                         else p.meta_description
                       end,
    is_featured      = coalesce((p.scheduled_draft ->> 'is_featured')::boolean, p.is_featured),
    status           = 'published',
    published_at     = case
                         when p.status = 'published'
                           and p.published_at is not null
                           and p.published_at <= now()
                           then p.published_at
                         else coalesce(p.scheduled_at, p.published_at, now())
                       end,
    scheduled_at     = null,
    scheduled_draft  = null
  where p.scheduled_at is not null
    and p.scheduled_at <= now()
  returning p.slug;
end;
$$;

revoke all on function public.apply_due_post_schedules() from public;
grant execute on function public.apply_due_post_schedules() to anon, authenticated, service_role;
