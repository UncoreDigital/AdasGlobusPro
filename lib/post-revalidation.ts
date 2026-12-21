import { revalidatePath } from "next/cache";

/**
 * Flushes Next.js ISR/Data Cache entries for the Insights index, post detail
 * routes, localized regional routes, sitemap.xml, and llms.txt.
 */
export function revalidateBlogPaths(slugs: string[] = []): string[] {
  const revalidated: string[] = [];
  const flush = (path: string, type?: "page" | "layout") => {
    revalidatePath(path, type);
    revalidated.push(type ? `${path} (${type})` : path);
  };

  flush("/blog");
  flush("/us/blog");
  flush("/ca/blog");
  flush("/sitemap.xml");
  flush("/llms.txt");

  for (const slug of slugs) {
    if (!slug) continue;
    flush(`/blog/${slug}`);
    flush(`/us/blog/${slug}`);
    flush(`/ca/blog/${slug}`);
  }

  /* Cover slug renames and newly promoted scheduled posts. */
  flush("/blog/[slug]", "page");
  flush("/[region]/blog/[slug]", "page");

  return revalidated;
}
