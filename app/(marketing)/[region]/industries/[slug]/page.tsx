import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IndustryDetailPageView, {
  getIndustryDetailMetadata,
} from "@/components/pages/IndustryDetailPageView";
import { industrySlugs } from "@/lib/industries-data";
import { isRegionCode, regionCodes } from "@/lib/regions";

export function generateStaticParams() {
  return regionCodes.flatMap((region) =>
    industrySlugs.map((slug) => ({ region, slug }))
  );
}

export function generateMetadata({
  params,
}: {
  params: { region: string; slug: string };
}): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getIndustryDetailMetadata(params.slug, params.region);
}

export default function RegionIndustryPage({
  params,
}: {
  params: { region: string; slug: string };
}) {
  if (!isRegionCode(params.region)) notFound();
  return <IndustryDetailPageView slug={params.slug} region={params.region} />;
}
