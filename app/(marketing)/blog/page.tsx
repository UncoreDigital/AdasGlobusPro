import type { Metadata } from "next";
import BlogPageView, { getBlogMetadata } from "@/components/pages/BlogPageView";

export const metadata: Metadata = getBlogMetadata(null);

export default async function BlogPage() {
  return <BlogPageView region={null} />;
}
