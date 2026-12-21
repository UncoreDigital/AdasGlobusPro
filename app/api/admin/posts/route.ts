import { NextResponse } from "next/server";
import { revalidateBlogPaths } from "@/lib/post-revalidation";
import { getEffectivePostStatus } from "@/lib/post-schedule";
import { resolveAdminApiClient } from "@/lib/supabase/admin";
import type { Post, PublishStatus, ScheduledPostDraft } from "@/lib/supabase/types";
import { automationPostSchema } from "@/lib/validation";

function buildPostFields(data: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  cover_url?: string | null;
  cover_alt?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  is_featured: boolean;
}): Required<ScheduledPostDraft> {
  return {
    title: data.title.trim(),
    slug: data.slug.trim(),
    excerpt: data.excerpt.trim(),
    content: data.content,
    category: data.category.trim() || "Insights",
    author: data.author.trim() || "ADAS Globus Pro",
    cover_url: data.cover_url?.trim() || null,
    cover_alt: data.cover_alt?.trim() || null,
    meta_title: data.meta_title?.trim() || null,
    meta_description: data.meta_description?.trim() || null,
    is_featured: Boolean(data.is_featured),
  };
}

function buildRowPayload(
  fields: Required<ScheduledPostDraft>,
  status: PublishStatus,
  publishedAt: string | null,
  existing: Post | null
) {
  return {
    ...fields,
    status,
    published_at: publishedAt,
    ...(existing && "scheduled_at" in existing
      ? { scheduled_at: null, scheduled_draft: null }
      : {}),
  };
}

/**
 * List posts for admin automation (`?status=all|draft|scheduled|published`).
 */
export async function GET(request: Request) {
  const auth = await resolveAdminApiClient(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const filter = new URL(request.url).searchParams.get("status") ?? "all";
  const { data, error } = await auth.client
    .from("posts")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = ((data ?? []) as Post[]).map((post) => ({
    ...post,
    effective_status: getEffectivePostStatus(post),
  }));

  const filtered =
    filter === "all" ? rows : rows.filter((post) => post.effective_status === filter);

  return NextResponse.json({ posts: filtered });
}

/**
 * Create or update/schedule a post via automation or admin tooling.
 */
async function upsertPost(request: Request) {
  const auth = await resolveAdminApiClient(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = automationPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid post fields.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const fields = buildPostFields(input);
  const scheduleIso = input.scheduled_at ?? input.published_at ?? null;
  const action =
    input.action ??
    (scheduleIso && Date.parse(scheduleIso) > Date.now()
      ? "schedule"
      : input.status === "published"
        ? "publish"
        : "draft");

  if (action === "schedule") {
    if (!scheduleIso || Number.isNaN(Date.parse(scheduleIso)) || Date.parse(scheduleIso) <= Date.now()) {
      return NextResponse.json(
        { error: "Scheduling requires a valid future ISO timestamp in `scheduled_at` or `published_at`." },
        { status: 400 }
      );
    }
  }

  const lookup = input.id
    ? await auth.client.from("posts").select("*").eq("id", input.id).maybeSingle()
    : await auth.client.from("posts").select("*").eq("slug", fields.slug).maybeSingle();
  const existing = (lookup.data as Post | null) ?? null;
  const existingEffective = existing ? getEffectivePostStatus(existing) : "draft";

  let result;
  if (action === "schedule" && existing && existingEffective === "published") {
    /* Stage update on already-published post without disturbing the live version. */
    result = await auth.client
      .from("posts")
      .update({ scheduled_at: scheduleIso, scheduled_draft: fields })
      .eq("id", existing.id)
      .select("*")
      .single();
  } else {
    const nextStatus: PublishStatus = action === "draft" ? "draft" : "published";
    const nextPublishedAt =
      action === "schedule"
        ? scheduleIso
        : action === "publish"
          ? existingEffective === "published" && existing?.published_at
            ? existing.published_at
            : new Date().toISOString()
          : null;

    const row = buildRowPayload(fields, nextStatus, nextPublishedAt, existing);
    result = existing
      ? await auth.client.from("posts").update(row).eq("id", existing.id).select("*").single()
      : await auth.client.from("posts").insert(row).select("*").single();
  }

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? "Failed to save post." },
      { status: result.error?.code === "23505" ? 409 : 500 }
    );
  }

  const saved = result.data as Post;
  revalidateBlogPaths([saved.slug]);

  return NextResponse.json({
    ok: true,
    post: {
      ...saved,
      effective_status: getEffectivePostStatus(saved),
    },
  });
}

export async function POST(request: Request) {
  return upsertPost(request);
}

export async function PATCH(request: Request) {
  return upsertPost(request);
}
