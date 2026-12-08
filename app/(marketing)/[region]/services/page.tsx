import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServicesPageView, { getServicesMetadata } from "@/components/pages/ServicesPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getServicesMetadata(params.region);
}

export default function RegionServicesPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <ServicesPageView region={params.region} />;
}
