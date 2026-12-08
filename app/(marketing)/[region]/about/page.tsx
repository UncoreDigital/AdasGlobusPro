import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AboutPageView, { getAboutMetadata } from "@/components/pages/AboutPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getAboutMetadata(params.region);
}

export default async function RegionAboutPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <AboutPageView region={params.region} />;
}
