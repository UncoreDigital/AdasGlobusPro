import { NextResponse } from "next/server";
import { revalidateBlogPaths } from "@/lib/post-revalidation";
import { applyDuePostSchedules } from "@/lib/posts";
import { createServiceRoleClient, hasCronSecret } from "@/lib/supabase/admin";
import { createClient, createStaticClient } from "@/lib/supabase/server";

/**
 * Automated scheduled-blog publisher & cache revalidator.
 *
 * Designed to be triggered by Vercel Cron, GitHub Actions, n8n/Make, or an
 * admin session. Promotes any due scheduled posts or staged updates (`0006`)
 * and flushes ISR caches for `/blog`, `/us/blog`, `/ca/blog`, `/blog/[slug]`,
 * `/sitemap.xml`, and `/llms.txt`.
 */
async function runPublishJob(request: Request) {
  let authorized = hasCronSecret(request);

  if (!authorized) {
    const sessionClient = createClient();
    if (sessionClient) {
      const {
        data: { user },
      } = await sessionClient.auth.getUser();
      if (user) authorized = true;
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const appliedSlugs = await applyDuePostSchedules();

  /* Also flush recently reached future-dated `published_at` posts (0001 model). */
  const reader = createServiceRoleClient() ?? createStaticClient();
  const recentSlugs: string[] = [];
  if (reader) {
    const nowIso = new Date().toISOString();
    const twentyMinutesAgo = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    const { data } = await reader
      .from("posts")
      .select("slug")
      .eq("status", "published")
      .gte("published_at", twentyMinutesAgo)
      .lte("published_at", nowIso);

    if (Array.isArray(data)) {
      for (const row of data as { slug: string }[]) {
        if (row.slug) recentSlugs.push(row.slug);
      }
    }
  }

  const uniqueSlugs = Array.from(new Set([...appliedSlugs, ...recentSlugs]));
  const revalidated = revalidateBlogPaths(uniqueSlugs);

  return NextResponse.json({
    ok: true,
    appliedSlugs,
    recentSlugs,
    revalidated,
    at: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return runPublishJob(request);
}

export async function POST(request: Request) {
  return runPublishJob(request);
}
