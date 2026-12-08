import type { Metadata } from "next";
import IndustryDetailPageView, {
  getIndustryDetailMetadata,
} from "@/components/pages/IndustryDetailPageView";
import { industrySlugs } from "@/lib/industries-data";

export function generateStaticParams() {
  return industrySlugs.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return getIndustryDetailMetadata(params.slug, null);
}

export default function IndustryPage({ params }: { params: { slug: string } }) {
  return <IndustryDetailPageView slug={params.slug} region={null} />;
}
