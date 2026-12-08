import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FaqsPageView, { getFaqsMetadata } from "@/components/pages/FaqsPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getFaqsMetadata(params.region);
}

export default function RegionFaqsPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <FaqsPageView region={params.region} />;
}
