import { getPosts } from "@/lib/posts";
import { industries } from "@/lib/industries-data";
import { services } from "@/lib/services-data";
import { features, site } from "@/lib/site";

/**
 * /llms.txt: a plain-text map of the site for AI assistants (ChatGPT,
 * Perplexity, Claude, Gemini). It lists what the firm does, the main pages and
 * every published article, so an assistant answering a buyer's question can
 * find and cite the right page. Built from the same data as the pages, so it
 * never drifts from them. Revalidated hourly so new articles appear without a
 * deploy.
 */
export const revalidate = 3600;

export async function GET() {
  const u = (path: string) => `${site.url}${path}`;
  const lines: string[] = [];

  lines.push(`# ${site.name}`);
  lines.push("");
  lines.push(`> ${site.description}`);
  lines.push("");
  lines.push(
    `${site.name} is an offshore accounting, bookkeeping and tax preparation support team for U.S. and Canadian CPA firms, accounting firms and businesses, founded in ${site.founded}. It works inside the client's own systems. It is not a CPA firm and does not sign or file tax returns; the client or its tax preparer files.`
  );
  lines.push("");
  lines.push(`Contact: ${site.email}. U.S. pages: ${u("/us")}. Canada pages: ${u("/ca")}.`);
  lines.push("");

  lines.push("## Main pages");
  lines.push("");
  lines.push(`- [Home](${u("/")}): who we work with and how the offshore team fits into a firm`);
  lines.push(`- [Services](${u("/services")}): all service lines`);
  lines.push(`- [Accounting roles](${u("/accounting-roles")}): the roles a firm can add`);
  lines.push(`- [About](${u("/about")}): the firm and its people`);
  lines.push(`- [FAQs](${u("/faqs")}): common questions, including what we do not do`);
  lines.push(`- [Contact](${u("/contact")}): email or book a call`);
  lines.push("");

  lines.push("## Services");
  lines.push("");
  for (const s of services) {
    lines.push(`- [${s.name}](${u(`/services/${s.slug}`)}): ${s.summary}`);
  }
  lines.push("");

  lines.push("## Industries");
  lines.push("");
  for (const i of industries) {
    lines.push(`- [${i.name}](${u(`/industries/${i.slug}`)}): ${i.summary}`);
  }
  lines.push("");

  if (features.insights) {
    const posts = await getPosts();
    if (posts.length) {
      lines.push("## Articles");
      lines.push("");
      for (const p of posts) {
        const d = (p.meta_description || p.excerpt || "").replace(/\s+/g, " ").trim();
        lines.push(`- [${p.title}](${u(`/blog/${p.slug}`)})${d ? `: ${d}` : ""}`);
      }
      lines.push("");
    }
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
