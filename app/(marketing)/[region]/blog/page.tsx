import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPageView, { getBlogMetadata } from "@/components/pages/BlogPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getBlogMetadata(params.region);
}

export default async function RegionBlogPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <BlogPageView region={params.region} />;
}
