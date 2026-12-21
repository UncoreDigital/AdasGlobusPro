"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, ExternalLink, Search, Star } from "lucide-react";
import {
  formatScheduledDateTime,
  getEffectivePostStatus,
  getScheduledTimestamp,
  hasStagedUpdate,
  type EffectivePostStatus,
} from "@/lib/post-schedule";
import type { Post } from "@/lib/supabase/types";
import { cn, formatDate, readingTime } from "@/lib/utils";

type FilterValue = "all" | EffectivePostStatus;

export default function PostsTable({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");

  const classified = useMemo(
    () =>
      posts.map((post) => ({
        post,
        effectiveStatus: getEffectivePostStatus(post),
        stagedUpdate: hasStagedUpdate(post),
        scheduleIso: getScheduledTimestamp(post),
      })),
    [posts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return classified.filter(({ post, effectiveStatus }) => {
      if (filter !== "all" && effectiveStatus !== filter) return false;
      if (!q) return true;
      return [post.title, post.excerpt, post.category].some((field) =>
        field.toLowerCase().includes(q)
      );
    });
  }, [classified, query, filter]);

  const counts: Record<FilterValue, number> = {
    all: classified.length,
    published: classified.filter((p) => p.effectiveStatus === "published").length,
    scheduled: classified.filter((p) => p.effectiveStatus === "scheduled").length,
    draft: classified.filter((p) => p.effectiveStatus === "draft").length,
  };

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts…"
            aria-label="Search posts"
            className="h-11 w-full rounded-lg border border-input bg-white pl-10 pr-4 text-[14px] transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "published", "scheduled", "draft"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold capitalize transition-colors",
                filter === status
                  ? "border-navy-deep bg-navy-deep text-white"
                  : "border-border bg-white text-ink-muted hover:border-brand/40 hover:text-navy-deep"
              )}
            >
              {status} <span className="ml-1 opacity-60">{counts[status]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-border bg-white">
        {filtered.length === 0 ? (
          <p className="p-12 text-center text-[14px] text-ink-muted">
            {posts.length === 0
              ? "No posts yet. Write the first one."
              : "Nothing matches that filter."}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map(({ post, effectiveStatus, stagedUpdate, scheduleIso }) => (
              <li key={post.id}>
                <div className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50 sm:px-6">
                  <Link href={`/admin/posts/${post.id}`} className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-[14.5px] font-semibold text-navy-deep">
                      {post.is_featured && (
                        <Star
                          className="h-3.5 w-3.5 shrink-0 fill-accent text-accent"
                          aria-label="Featured"
                        />
                      )}
                      {post.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-muted">
                      <span className="rounded bg-brand/10 px-1.5 py-0.5 font-medium text-brand">
                        {post.category}
                      </span>
                      <span>{readingTime(post.content)} min read</span>
                      <span>
                        {effectiveStatus === "scheduled" && scheduleIso
                          ? `Scheduled for ${formatScheduledDateTime(scheduleIso)}`
                          : stagedUpdate && scheduleIso
                            ? `Update scheduled for ${formatScheduledDateTime(scheduleIso)}`
                            : post.published_at
                              ? formatDate(post.published_at)
                              : `Updated ${formatDate(post.updated_at)}`}
                      </span>
                    </p>
                  </Link>

                  <div className="flex shrink-0 items-center gap-3">
                    {stagedUpdate && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                        <CalendarClock className="h-3 w-3" aria-hidden="true" />
                        Update scheduled
                      </span>
                    )}

                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold capitalize",
                        effectiveStatus === "published"
                          ? "bg-emerald/10 text-emerald"
                          : effectiveStatus === "scheduled"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-accent/15 text-accent-dark"
                      )}
                    >
                      {effectiveStatus === "scheduled" && (
                        <CalendarClock className="h-3 w-3" aria-hidden="true" />
                      )}
                      {effectiveStatus}
                    </span>

                    {effectiveStatus === "published" && (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${post.title} on the live site`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-brand/10 hover:text-brand"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
