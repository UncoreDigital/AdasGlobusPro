import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostPageView, { getBlogPostMetadata } from "@/components/pages/BlogPostPageView";
import { getPostSlugs } from "@/lib/posts";
import { isRegionCode, regionCodes } from "@/lib/regions";
import { features } from "@/lib/site";

export async function generateStaticParams() {
  if (!features.insights) return [];
  const slugs = await getPostSlugs();
  return regionCodes.flatMap((region) => slugs.map((slug) => ({ region, slug })));
}

export async function generateMetadata({
  params,
}: {
  params: { region: string; slug: string };
}): Promise<Metadata> {
  if (!isRegionCode(params.region)) return {};
  return getBlogPostMetadata(params.slug, params.region);
}

export default async function RegionPostPage({
  params,
}: {
  params: { region: string; slug: string };
}) {
  if (!isRegionCode(params.region)) notFound();
  return <BlogPostPageView slug={params.slug} region={params.region} />;
}
