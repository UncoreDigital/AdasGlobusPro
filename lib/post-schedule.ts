import type { Post } from "@/lib/supabase/types";

export type EffectivePostStatus = "draft" | "scheduled" | "published";

function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Classifies a post across Draft, Scheduled, and Published.
 *
 * A post is "published" only when `status === 'published'` and its `published_at`
 * timestamp has passed. A post with a future `published_at` (or a draft with a
 * future `scheduled_at`) is "scheduled".
 */
export function getEffectivePostStatus(
  post: Pick<Post, "status" | "published_at" | "scheduled_at">,
  nowMs = Date.now()
): EffectivePostStatus {
  if (post.status === "published") {
    const pubMs = parseTime(post.published_at);
    if (pubMs === null || pubMs > nowMs) return "scheduled";
    return "published";
  }
  const schedMs = parseTime(post.scheduled_at);
  if (schedMs !== null && schedMs > nowMs) return "scheduled";
  return "draft";
}

/** True when an already-live post has a staged draft update waiting for `scheduled_at`. */
export function hasStagedUpdate(
  post: Pick<Post, "status" | "published_at" | "scheduled_at" | "scheduled_draft"> | null | undefined,
  nowMs = Date.now()
): boolean {
  if (!post) return false;
  if (getEffectivePostStatus(post, nowMs) !== "published") return false;
  const schedMs = parseTime(post.scheduled_at);
  return Boolean(post.scheduled_draft && schedMs !== null && schedMs > nowMs);
}

/** Returns the target ISO timestamp if the post has a pending publish or staged update. */
export function getScheduledTimestamp(
  post: Pick<Post, "status" | "published_at" | "scheduled_at" | "scheduled_draft"> | null | undefined,
  nowMs = Date.now()
): string | null {
  if (!post) return null;
  const schedMs = parseTime(post.scheduled_at);
  if (schedMs !== null && schedMs > nowMs) return post.scheduled_at ?? null;
  if (post.status === "published") {
    const pubMs = parseTime(post.published_at);
    if (pubMs !== null && pubMs > nowMs) return post.published_at ?? null;
  }
  return null;
}

/** Formats an ISO timestamp into `<input type="datetime-local">` local value (`YYYY-MM-DDTHH:mm`). */
export function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

/** Converts a local `YYYY-MM-DDTHH:mm` value into a UTC ISO string, or null if invalid. */
export function fromDateTimeLocalValue(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function formatScheduledDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}
