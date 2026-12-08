import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailPageView, {
  getServiceDetailMetadata,
} from "@/components/pages/ServiceDetailPageView";
import { isRegionCode, regionCodes } from "@/lib/regions";
import { serviceSlugs } from "@/lib/services-data";

export function generateStaticParams() {
  return regionCodes.flatMap((region) =>
    serviceSlugs.map((slug) => ({ region, slug }))
  );
}

export function generateMetadata({
  params,
}: {
  params: { region: string; slug: string };
}): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getServiceDetailMetadata(params.slug, params.region);
}

export default function RegionServicePage({
  params,
}: {
  params: { region: string; slug: string };
}) {
  if (!isRegionCode(params.region)) notFound();
  return <ServiceDetailPageView slug={params.slug} region={params.region} />;
}
