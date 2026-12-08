import type { Metadata } from "next";
import BlogPostPageView, { getBlogPostMetadata } from "@/components/pages/BlogPostPageView";
import { getPostSlugs } from "@/lib/posts";
import { features } from "@/lib/site";

export async function generateStaticParams() {
  if (!features.insights) return [];
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  return getBlogPostMetadata(params.slug, null);
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  return <BlogPostPageView slug={params.slug} region={null} />;
}
