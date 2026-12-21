import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { revalidateBlogPaths } from "@/lib/post-revalidation";
import { createClient } from "@/lib/supabase/server";

/**
 * On-demand revalidation for everything the admin can edit.
 *
 * Both admin forms write straight to Supabase from the browser, so Next.js has
 * no idea anything changed. Without this the only refresh path was the
 * five-minute ISR window on the marketing layout — and because ISR serves
 * stale-while-revalidate, the first reload after that window still returns the
 * old page and merely schedules the rebuild. Someone who saves, waits,
 * refreshes once and sees no change concludes the CMS is broken, which is
 * exactly what happened with the blog.
 *
 * Callers: components/admin/PostEditor.tsx and components/admin/SettingsForm.tsx.
 */

type Scope = "post" | "settings";

export async function POST(request: Request) {
  const supabase = createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let scope: Scope = "post";
  let slug: string | undefined;
  try {
    const body = await request.json();
    if (body?.scope === "settings" || body?.scope === "post") scope = body.scope;
    if (typeof body?.slug === "string" && body.slug.length <= 200) slug = body.slug;
  } catch {
    /* No body is fine — the default scope still flushes the index paths. */
  }

  let revalidated: string[];
  if (scope === "settings") {
    revalidatePath("/", "layout");
    revalidated = ["/ (layout)"];
  } else {
    revalidated = revalidateBlogPaths(slug ? [slug] : []);
  }

  return NextResponse.json({ scope, revalidated, at: Date.now() });
}
