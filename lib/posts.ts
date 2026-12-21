import { createStaticClient } from "@/lib/supabase/server";
import type { Post } from "@/lib/supabase/types";

/**
 * Published-content reads for the Insights blog.
 *
 * Every query here filters on the published state explicitly even though RLS
 * already does for anonymous readers. That redundancy is deliberate: an admin
 * session hitting the public route would otherwise be served drafts through
 * their own authenticated policy, and see a page no visitor can see.
 */

const PUBLISHED = "status.eq.published";

/**
 * "Now", rounded down to the minute.
 *
 * This cut-off ends up in the PostgREST query string, which is the URL Next.js
 * keys its Data Cache on. At millisecond precision every single render produced
 * a URL nothing had ever requested before, so the cache could never hit and one
 * build left 454 entries behind — a cache that only ever grows and never
 * answers. Rounding gives a key that repeats.
 *
 * The cost is that a post scheduled for 10:00:30 goes live at 10:01 instead.
 * That is the right trade for scheduled publishing, which nobody here uses to
 * the second.
 */
function publishedBefore() {
  const now = new Date();
  now.setSeconds(0, 0);
  return now.toISOString();
}

function publishedFilter<T extends { eq: Function; not: Function; lte: Function }>(query: T) {
  return (query as any)
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", publishedBefore());
}

/**
 * Promotes any scheduled posts or staged updates whose `scheduled_at <= now()`.
 * Safely no-ops if migration `0006_scheduled_posts.sql` has not been applied yet.
 */
export async function applyDuePostSchedules(): Promise<string[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase.rpc("apply_due_post_schedules");
    if (error || !Array.isArray(data)) return [];
    return (data as { slug?: string }[])
      .map((row) => row.slug)
      .filter((s): s is string => typeof s === "string" && s.length > 0);
  } catch {
    return [];
  }
}

export async function getPosts(limit?: number): Promise<Post[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];

  await applyDuePostSchedules();

  let query = supabase.from("posts").select("*");
  query = publishedFilter(query).order("published_at", { ascending: false });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as Post[];
}

export async function getPost(slug: string): Promise<Post | null> {
  const supabase = createStaticClient();
  if (!supabase) return null;

  await applyDuePostSchedules();

  const { data, error } = await publishedFilter(
    supabase.from("posts").select("*").eq("slug", slug)
  ).maybeSingle();

  if (error || !data) return null;
  return data as Post;
}

export async function getPostSlugs(): Promise<string[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];

  await applyDuePostSchedules();

  const { data, error } = await publishedFilter(supabase.from("posts").select("slug"));
  if (error || !data) return [];
  return (data as { slug: string }[]).map((p) => p.slug);
}

/** Related posts: same category first, most recent, excluding the current one. */
export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const supabase = createStaticClient();
  if (!supabase) return [];

  const { data } = await publishedFilter(
    supabase.from("posts").select("*").neq("id", post.id).eq("category", post.category)
  )
    .order("published_at", { ascending: false })
    .limit(limit);

  const sameCategory = (data as Post[] | null) ?? [];
  if (sameCategory.length >= limit) return sameCategory;

  /* Top up from anywhere when the category is thin. */
  const { data: rest } = await publishedFilter(
    supabase
      .from("posts")
      .select("*")
      .neq("id", post.id)
      .not("id", "in", `(${sameCategory.map((p) => p.id).join(",") || "null"})`)
  )
    .order("published_at", { ascending: false })
    .limit(limit - sameCategory.length);

  return [...sameCategory, ...((rest as Post[] | null) ?? [])];
}

export { PUBLISHED };
