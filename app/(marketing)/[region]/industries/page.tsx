import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IndustriesPageView, { getIndustriesMetadata } from "@/components/pages/IndustriesPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getIndustriesMetadata(params.region);
}

export default function RegionIndustriesPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <IndustriesPageView region={params.region} />;
}
