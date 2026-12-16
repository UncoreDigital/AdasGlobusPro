import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, User } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import CTA from "@/components/sections/CTA";
import { getPost, getRelatedPosts } from "@/lib/posts";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { features, site } from "@/lib/site";
import { formatDate, readingTime } from "@/lib/utils";

function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
      "strong", "b", "em", "i", "u", "s", "strike", "code", "pre", "blockquote",
      "ul", "ol", "li", "a", "img", "span", "mark", "sub", "sup",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      ol: ["start"],
      "*": ["style"],
    },
    allowedStyles: {
      "*": { "text-align": [/^(left|right|center|justify)$/] },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
  });
}

/**
 * Question-and-answer pairs from an article's FAQ section, for FAQPage schema.
 *
 * Articles write their FAQ as an <h2> or <h3> heading containing "FAQ" or
 * "Frequently asked", followed by paragraphs that open with the question in
 * bold: <p><strong>Question?</strong> Answer.</p>. The section ends at the
 * next <h2>. Only the visible text is used, so the schema always matches what
 * the reader sees. Returns [] when there is no such section or fewer than two
 * pairs, and nothing is emitted.
 */
function extractFaqs(html: string): { q: string; a: string }[] {
  const text = (s: string) =>
    s
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\s+/g, " ")
      .trim();
  const heading = /<h([23])[^>]*>((?:(?!<\/h[23]>).)*?(?:FAQ|Frequently asked)(?:(?!<\/h[23]>).)*?)<\/h\1>/i.exec(html);
  if (!heading) return [];
  const rest = html.slice(heading.index + heading[0].length);
  const end = rest.search(/<h2[\s>]/i);
  const section = end === -1 ? rest : rest.slice(0, end);
  const pairs: { q: string; a: string }[] = [];
  const para = /<p[^>]*>\s*<(strong|b)>([\s\S]*?)<\/\1>([\s\S]*?)<\/p>/gi;
  let m: RegExpExecArray | null;
  while ((m = para.exec(section))) {
    const q = text(m[2]);
    const a = text(m[3]);
    if (q.endsWith("?") && a.length > 20) pairs.push({ q, a });
  }
  return pairs.length >= 2 ? pairs : [];
}

export async function getBlogPostMetadata(
  slug: string,
  region?: RegionCode | null
): Promise<Metadata> {
  const post = await getPost(slug);
  if (!post) return {};

  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt;
  const urlPath = localizePath(`/blog/${post.slug}`, region);

  return {
    title,
    description,
    alternates: regionAlternates(`/blog/${post.slug}`, region),
    openGraph: {
      type: "article",
      title,
      description,
      url: `${site.url}${urlPath}`,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [post.author],
      images: post.cover_url ? [{ url: post.cover_url }] : undefined,
    },
  };
}

export default async function BlogPostPageView({
  slug,
  region,
}: {
  slug: string;
  region?: RegionCode | null;
}) {
  if (!features.insights) notFound();

  const post = await getPost(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post);
  const clean = sanitizePostHtml(post.content);
  const postUrl = `${site.url}${localizePath(`/blog/${post.slug}`, region)}`;
  const faqs = extractFaqs(clean);

  return (
    <>
      <article>
        <header className="relative overflow-hidden bg-navy-deep">
          <div
            className="absolute inset-0"
            style={{ backgroundImage: "var(--gradient-brand)" }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-navy-deep/75" aria-hidden="true" />
          <div className="absolute inset-0 bg-grid opacity-40" aria-hidden="true" />

          <div className="container relative py-14 md:py-20">
            <Link
              href={localizePath("/blog", region)}
              className="inline-flex items-center gap-2 text-[13px] text-white/60 transition-colors hover:text-accent-light"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All insights
            </Link>

            <Reveal className="mt-6 max-w-3xl">
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-accent-light">
                {post.category}
              </span>
              <h1 className="mt-5 text-[2rem] font-extrabold leading-[1.2] tracking-[-0.01em] text-white [text-wrap:pretty] sm:text-[2.5rem]">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="mt-5 text-[16px] leading-[1.75] text-white/70">{post.excerpt}</p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-white/55">
                <span className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {post.author}
                </span>
                {post.published_at && (
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDate(post.published_at)}
                  </span>
                )}
                <span className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {readingTime(post.content)} min read
                </span>
              </div>
            </Reveal>
          </div>
        </header>

        <div className="section bg-white">
          <div className="container">
            <div className="mx-auto max-w-[46rem]">
              {post.cover_url && (
                <Reveal className="relative mb-12 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
                  <Image
                    src={post.cover_url}
                    alt={post.cover_alt ?? ""}
                    fill
                    sizes="(min-width: 768px) 46rem, 100vw"
                    className="object-cover"
                    priority
                  />
                </Reveal>
              )}

              <div className="prose-adas" dangerouslySetInnerHTML={{ __html: clean }} />
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-tight bg-slate-50">
          <div className="container">
            <h2 className="text-xl font-extrabold text-navy-deep sm:text-2xl">Related reading</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={localizePath(`/blog/${item.slug}`, region)}
                  className="card-edge group flex flex-col p-6 hover:-translate-y-1 hover:shadow-card"
                >
                  <span className="text-[12px] font-semibold text-brand">{item.category}</span>
                  <h3 className="mt-2.5 flex-1 text-[15.5px] font-bold leading-snug text-navy-deep transition-colors group-hover:text-brand">
                    {item.title}
                  </h3>
                  <span className="mt-4 flex items-center justify-between gap-3">
                    {item.published_at ? (
                      <span className="text-[12.5px] text-ink-muted">
                        {formatDate(item.published_at)}
                      </span>
                    ) : (
                      <span aria-hidden="true" />
                    )}
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
                      Read the piece
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.meta_description || post.excerpt,
          url: postUrl,
          datePublished: post.published_at ?? undefined,
          dateModified: post.updated_at,
          author: { "@type": "Organization", name: post.author },
          publisher: { "@id": `${site.url}/#organization` },
          image: post.cover_url ? [post.cover_url] : undefined,
          mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
          inLanguage: region === "ca" ? "en-CA" : "en-US",
          articleSection: post.category || undefined,
        }}
      />

      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            url: postUrl,
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}
    </>
  );
}
