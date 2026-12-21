"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { Button } from "@/components/ui/Button";
import {
  formatScheduledDateTime,
  fromDateTimeLocalValue,
  getEffectivePostStatus,
  getScheduledTimestamp,
  hasStagedUpdate,
  toDateTimeLocalValue,
  type EffectivePostStatus,
} from "@/lib/post-schedule";
import { createClient } from "@/lib/supabase/client";
import type { Post, PublishStatus, ScheduledPostDraft } from "@/lib/supabase/types";
import { cn, slugify } from "@/lib/utils";

const CATEGORIES = [
  "Insights",
  "Offshore Delivery",
  "Tax & Compliance",
  "Audit",
  "Technology",
  "Practice Growth",
];

const BUCKET = "post-media";

async function revalidatePublicPages(slug?: string) {
  try {
    const res = await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "post", slug }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function presetLocalDateTime(kind: "hour" | "tomorrow9" | "monday9"): string {
  const d = new Date();
  if (kind === "hour") {
    d.setHours(d.getHours() + 1, 0, 0, 0);
  } else if (kind === "tomorrow9") {
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
  } else {
    const day = d.getDay();
    const diff = day === 1 ? 7 : (8 - day) % 7;
    d.setDate(d.getDate() + diff);
    d.setHours(9, 0, 0, 0);
  }
  return toDateTimeLocalValue(d.toISOString());
}

/**
 * Post create/edit screen with draft, immediate publish, and scheduled publishing
 * (plus staged future updates on already-published posts when migration 0006
 * is active).
 */
export default function PostEditor({ post }: { post: Post | null }) {
  const router = useRouter();
  const isNew = post === null;
  const fileInput = useRef<HTMLInputElement>(null);

  const initialStaged = hasStagedUpdate(post);
  const stagedDraft = initialStaged ? post?.scheduled_draft : null;
  const initialScheduleIso = getScheduledTimestamp(post);

  const [form, setForm] = useState({
    title: stagedDraft?.title ?? post?.title ?? "",
    slug: stagedDraft?.slug ?? post?.slug ?? "",
    excerpt: stagedDraft?.excerpt ?? post?.excerpt ?? "",
    content: stagedDraft?.content ?? post?.content ?? "",
    category: stagedDraft?.category ?? post?.category ?? "Insights",
    author: stagedDraft?.author ?? post?.author ?? "ADAS Globus Pro",
    cover_url: stagedDraft?.cover_url ?? post?.cover_url ?? "",
    cover_alt: stagedDraft?.cover_alt ?? post?.cover_alt ?? "",
    meta_title: stagedDraft?.meta_title ?? post?.meta_title ?? "",
    meta_description: stagedDraft?.meta_description ?? post?.meta_description ?? "",
    is_featured: stagedDraft?.is_featured ?? post?.is_featured ?? false,
    status: post?.status ?? ("draft" as "draft" | "published"),
  });

  const [publishedAt, setPublishedAt] = useState<string | null>(post?.published_at ?? null);
  const [stagedActive, setStagedActive] = useState<boolean>(initialStaged);
  const [scheduledLocal, setScheduledLocal] = useState<string>(
    toDateTimeLocalValue(initialScheduleIso)
  );
  const [activeScheduleIso, setActiveScheduleIso] = useState<string | null>(initialScheduleIso);

  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [savedNotice, setSavedNotice] = useState<string>("Saved and live");
  const [stale, setStale] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const effectiveStatus: EffectivePostStatus = getEffectivePostStatus({
    status: form.status,
    published_at: publishedAt,
    scheduled_at: stagedActive ? activeScheduleIso : null,
  });

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  function onTitleChange(title: string) {
    setForm((current) => ({
      ...current,
      title,
      slug: slugTouched ? current.slug : slugify(title),
    }));
  }

  const uploadImage = useCallback(async (file: File): Promise<string | null> => {
    const supabase = createClient();
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { cacheControl: "31536000", upsert: false });

    if (uploadError) {
      setError(`Upload failed: ${uploadError.message}`);
      return null;
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }, []);

  async function onCoverSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const url = await uploadImage(file);
    setUploading(false);
    if (url) set("cover_url", url);
    event.target.value = "";
  }

  const pickInlineImage = useCallback(async (): Promise<string | null> => {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return resolve(null);
        setUploading(true);
        const url = await uploadImage(file);
        setUploading(false);
        resolve(url);
      };
      input.click();
    });
  }, [uploadImage]);

  async function save(mode: "published" | "scheduled" | "draft") {
    if (!form.title.trim()) {
      setError("A title is required.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      setError("The slug must be lowercase letters, numbers and hyphens only.");
      return;
    }

    let scheduleIso: string | null = null;
    if (mode === "scheduled") {
      scheduleIso = fromDateTimeLocalValue(scheduledLocal);
      if (!scheduleIso || Date.parse(scheduleIso) <= Date.now()) {
        setError("Choose a future date and time to schedule this post.");
        return;
      }
    }

    setState("saving");
    setError(null);

    const supabase = createClient();
    const fields: Required<ScheduledPostDraft> = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content,
      category: form.category,
      author: form.author.trim() || "ADAS Globus Pro",
      cover_url: form.cover_url.trim() || null,
      cover_alt: form.cover_alt.trim() || null,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      is_featured: form.is_featured,
    };

    const supportsStagedColumns = post ? "scheduled_at" in post : false;

    /* Staging a future update on an already-published post without taking it offline. */
    if (mode === "scheduled" && effectiveStatus === "published" && post) {
      const { error: stageError } = await supabase
        .from("posts")
        .update({
          scheduled_at: scheduleIso,
          scheduled_draft: fields,
        })
        .eq("id", post.id);

      if (stageError) {
        setState("error");
        if (
          stageError.message.includes("scheduled_draft") ||
          stageError.message.includes("scheduled_at")
        ) {
          setError(
            "Run supabase/migrations/0006_scheduled_posts.sql in the Supabase SQL Editor to schedule updates on already-published posts."
          );
        } else {
          setError(stageError.message);
        }
        return;
      }

      setStagedActive(true);
      setActiveScheduleIso(scheduleIso);
      setSavedNotice(
        `Update scheduled for ${formatScheduledDateTime(scheduleIso)}`
      );
      setState("saved");
      setStale(false);
      router.refresh();
      setTimeout(() => setState("idle"), 3500);
      return;
    }

    const nextStatus: PublishStatus = mode === "draft" ? "draft" : "published";
    const nextPublishedAt =
      mode === "scheduled"
        ? scheduleIso
        : mode === "published"
          ? effectiveStatus === "published" && publishedAt
            ? publishedAt
            : new Date().toISOString()
          : null;

    const payload: Omit<Post, "id" | "created_at" | "updated_at"> = {
      ...fields,
      status: nextStatus,
      published_at: nextPublishedAt,
      ...(supportsStagedColumns ? { scheduled_at: null, scheduled_draft: null } : {}),
    };

    const result = isNew
      ? await supabase.from("posts").insert(payload).select("id").single()
      : await supabase.from("posts").update(payload).eq("id", post.id).select("id").single();

    if (result.error) {
      setState("error");
      setError(
        result.error.code === "23505"
          ? "That slug is already in use by another post."
          : result.error.message
      );
      return;
    }

    const fresh = await revalidatePublicPages(payload.slug);
    set("status", nextStatus);
    setPublishedAt(nextPublishedAt);
    setStagedActive(false);
    setActiveScheduleIso(mode === "scheduled" ? scheduleIso : null);
    if (mode !== "scheduled") setScheduledLocal("");

    setSavedNotice(
      mode === "scheduled"
        ? `Scheduled for ${formatScheduledDateTime(scheduleIso)}`
        : mode === "draft"
          ? "Saved as draft"
          : "Saved and live"
    );
    setState("saved");
    setStale(!fresh);
    router.refresh();

    if (isNew) {
      router.replace(`/admin/posts/${result.data.id}`);
      return;
    }
    setTimeout(() => setState("idle"), 3000);
  }

  async function discardStagedUpdate() {
    if (!post || !stagedActive) return;
    if (!confirm("Discard the scheduled update and reload the currently live version?")) return;

    setState("saving");
    setError(null);
    const { error: clearError } = await createClient()
      .from("posts")
      .update({ scheduled_at: null, scheduled_draft: null })
      .eq("id", post.id);

    if (clearError) {
      setState("error");
      setError(clearError.message);
      return;
    }

    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      author: post.author,
      cover_url: post.cover_url ?? "",
      cover_alt: post.cover_alt ?? "",
      meta_title: post.meta_title ?? "",
      meta_description: post.meta_description ?? "",
      is_featured: post.is_featured,
      status: post.status,
    });
    setStagedActive(false);
    setActiveScheduleIso(null);
    setScheduledLocal("");
    setSavedNotice("Scheduled update discarded");
    setState("saved");
    router.refresh();
    setTimeout(() => setState("idle"), 2500);
  }

  async function remove() {
    if (!post) return;
    if (!confirm(`Delete "${post.title}" permanently? This cannot be undone.`)) return;

    const { error: deleteError } = await createClient().from("posts").delete().eq("id", post.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await revalidatePublicPages(post.slug);
    router.replace("/admin/posts");
    router.refresh();
  }

  const parsedInputIso = fromDateTimeLocalValue(scheduledLocal);
  const hasFutureInput = Boolean(parsedInputIso && Date.parse(parsedInputIso) > Date.now());

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-ink-muted transition-colors hover:text-navy-deep"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All posts
        </Link>

        <div className="flex items-center gap-3">
          {!isNew && effectiveStatus === "published" && (
            <a
              href={`/blog/${post?.slug ?? form.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-brand hover:text-brand-light"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View live
            </a>
          )}
          {!isNew && (
            <button
              type="button"
              onClick={remove}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13.5px] font-semibold text-destructive transition-colors hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </div>

      {stagedActive && activeScheduleIso && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-[13.5px] text-amber-950">
          <div className="flex items-start gap-2.5">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              <strong>Scheduled update pending:</strong> Your changes below will replace the live
              article automatically on{" "}
              <span className="font-semibold">{formatScheduledDateTime(activeScheduleIso)}</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={discardStagedUpdate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-amber-900 transition-colors hover:bg-amber-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Discard staged update
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-5">
          <div>
            <label htmlFor="title" className="mb-2 block text-[13px] font-semibold text-navy-deep">
              Title
            </label>
            <input
              id="title"
              value={form.title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="What is this piece called?"
              className="h-14 w-full rounded-xl border border-input bg-white px-5 font-display text-lg font-bold text-navy-deep transition-colors placeholder:font-normal placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div>
            <label htmlFor="excerpt" className="mb-2 block text-[13px] font-semibold text-navy-deep">
              Excerpt
              <span className="ml-2 font-normal text-slate-400">
                Shown on the blog index and in search results
              </span>
            </label>
            <textarea
              id="excerpt"
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              rows={2}
              maxLength={400}
              className="w-full rounded-xl border border-input bg-white px-4 py-3 text-[14px] transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
            <p className="mt-1.5 text-right text-[12px] text-slate-400">
              {form.excerpt.length}/400
            </p>
          </div>

          <div>
            <span className="mb-2 block text-[13px] font-semibold text-navy-deep">Body</span>
            <RichTextEditor
              value={form.content}
              onChange={(html) => set("content", html)}
              onRequestImage={pickInlineImage}
            />
          </div>
        </div>

        <aside className="space-y-5">
          {/* Publish & Schedule box */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand">
              Publish &amp; Schedule
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[13.5px]">
              <span className="text-ink-muted">Status</span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11.5px] font-semibold capitalize",
                  effectiveStatus === "published"
                    ? "bg-emerald/10 text-emerald"
                    : effectiveStatus === "scheduled"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-accent/15 text-accent-dark"
                )}
              >
                {effectiveStatus}
              </span>
              {stagedActive && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  Update queued
                </span>
              )}
            </div>

            {effectiveStatus === "scheduled" && activeScheduleIso && (
              <p className="mt-2.5 text-[12.5px] leading-snug text-amber-800">
                Goes live automatically on{" "}
                <strong className="font-semibold">
                  {formatScheduledDateTime(activeScheduleIso)}
                </strong>
                .
              </p>
            )}

            <label className="mt-4 flex items-center gap-2.5 text-[13.5px] text-ink-muted">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => set("is_featured", e.target.checked)}
                className="h-4 w-4 rounded border-input text-brand focus:ring-brand"
              />
              Feature this post
            </label>

            {/* Schedule date/time picker */}
            <div className="mt-5 rounded-lg border border-border bg-slate-50/80 p-3.5">
              <label
                htmlFor="schedule_at"
                className="flex items-center gap-1.5 text-[12.5px] font-semibold text-navy-deep"
              >
                <CalendarClock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                {effectiveStatus === "published"
                  ? "Schedule update for"
                  : "Schedule publish for"}
              </label>
              <input
                id="schedule_at"
                type="datetime-local"
                value={scheduledLocal}
                onChange={(e) => setScheduledLocal(e.target.value)}
                className="mt-2 h-10 w-full rounded-lg border border-input bg-white px-2.5 text-[13px] text-navy-deep transition-colors focus:border-brand focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setScheduledLocal(presetLocalDateTime("hour"))}
                  className="rounded border border-border bg-white px-2 py-1 text-[11px] font-semibold text-ink-muted transition-colors hover:border-brand/40 hover:text-navy-deep"
                >
                  +1 hr
                </button>
                <button
                  type="button"
                  onClick={() => setScheduledLocal(presetLocalDateTime("tomorrow9"))}
                  className="rounded border border-border bg-white px-2 py-1 text-[11px] font-semibold text-ink-muted transition-colors hover:border-brand/40 hover:text-navy-deep"
                >
                  Tomorrow 9 AM
                </button>
                <button
                  type="button"
                  onClick={() => setScheduledLocal(presetLocalDateTime("monday9"))}
                  className="rounded border border-border bg-white px-2 py-1 text-[11px] font-semibold text-ink-muted transition-colors hover:border-brand/40 hover:text-navy-deep"
                >
                  Next Mon
                </button>
                {scheduledLocal && (
                  <button
                    type="button"
                    onClick={() => setScheduledLocal("")}
                    className="rounded border border-transparent px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-destructive"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {hasFutureInput && (
                <Button
                  onClick={() => save("scheduled")}
                  variant="brand"
                  className="w-full"
                  disabled={state === "saving"}
                >
                  {state === "saving" ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  )}
                  {effectiveStatus === "published"
                    ? stagedActive
                      ? "Update scheduled changes"
                      : "Schedule update"
                    : effectiveStatus === "scheduled"
                      ? "Update schedule"
                      : "Schedule post"}
                </Button>
              )}

              <Button
                onClick={() => save("published")}
                variant="accent"
                className="w-full"
                disabled={state === "saving"}
              >
                {state === "saving" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                {effectiveStatus === "published" ? "Update live now" : "Publish now"}
              </Button>

              <Button
                onClick={() => save("draft")}
                variant="outline"
                className="w-full"
                disabled={state === "saving"}
              >
                {effectiveStatus === "published" ? "Revert to draft" : "Save as draft"}
              </Button>
            </div>

            {state === "saved" && !stale && (
              <p className="mt-4 flex items-start gap-2 text-[13px] font-semibold text-emerald">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{savedNotice}</span>
              </p>
            )}
            {state === "saved" && stale && (
              <p className="mt-4 flex items-start gap-2 text-[12.5px] font-medium text-amber-700">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {savedNotice}. The live page could not be refreshed just now and will update itself
                within five minutes.
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-[12.5px] text-destructive"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
          </section>

          {/* Cover */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand">
              Cover image
            </h2>

            {form.cover_url ? (
              <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src={form.cover_url}
                  alt=""
                  fill
                  sizes="20rem"
                  className="object-cover"
                  unoptimized
                />
                <button
                  type="button"
                  onClick={() => set("cover_url", "")}
                  aria-label="Remove cover image"
                  className="absolute right-2 top-2 rounded-md bg-navy-deep/80 p-1.5 text-white transition-colors hover:bg-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="mt-4 flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-ink-muted transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                )}
                <span className="text-[13px] font-semibold">
                  {uploading ? "Uploading…" : "Upload cover"}
                </span>
              </button>
            )}

            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              onChange={onCoverSelected}
              className="hidden"
            />

            <label
              htmlFor="cover_alt"
              className="mb-2 mt-4 block text-[13px] font-semibold text-navy-deep"
            >
              Alt text
            </label>
            <input
              id="cover_alt"
              value={form.cover_alt}
              onChange={(e) => set("cover_alt", e.target.value)}
              placeholder="Describe the image"
              className="h-10 w-full rounded-lg border border-input bg-white px-3 text-[13.5px] transition-colors focus:border-brand focus:outline-none"
            />
          </section>

          {/* Meta */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand">
              Details
            </h2>

            <div className="mt-4 space-y-4">
              <Field label="Slug" htmlFor="slug">
                <input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", e.target.value);
                  }}
                  className="h-10 w-full rounded-lg border border-input bg-white px-3 font-mono text-[13px] transition-colors focus:border-brand focus:outline-none"
                />
                <p className="mt-1.5 truncate text-[12px] text-slate-400">/blog/{form.slug}</p>
              </Field>

              <Field label="Category" htmlFor="category">
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-white px-3 text-[13.5px] transition-colors focus:border-brand focus:outline-none"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </Field>

              <Field label="Author" htmlFor="author">
                <input
                  id="author"
                  value={form.author}
                  onChange={(e) => set("author", e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-white px-3 text-[13.5px] transition-colors focus:border-brand focus:outline-none"
                />
              </Field>
            </div>
          </section>

          {/* SEO */}
          <section className="rounded-xl border border-border bg-white p-5">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand">SEO</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
              Leave empty to fall back to the title and excerpt.
            </p>

            <div className="mt-4 space-y-4">
              <Field label="Meta title" htmlFor="meta_title">
                <input
                  id="meta_title"
                  value={form.meta_title}
                  onChange={(e) => set("meta_title", e.target.value)}
                  maxLength={200}
                  className="h-10 w-full rounded-lg border border-input bg-white px-3 text-[13.5px] transition-colors focus:border-brand focus:outline-none"
                />
              </Field>

              <Field label="Meta description" htmlFor="meta_description">
                <textarea
                  id="meta_description"
                  value={form.meta_description}
                  onChange={(e) => set("meta_description", e.target.value)}
                  rows={3}
                  maxLength={320}
                  className="w-full rounded-lg border border-input bg-white px-3 py-2 text-[13.5px] transition-colors focus:border-brand focus:outline-none"
                />
              </Field>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-[13px] font-semibold text-navy-deep">
        {label}
      </label>
      {children}
    </div>
  );
}
