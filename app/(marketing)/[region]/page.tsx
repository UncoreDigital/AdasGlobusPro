import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePageView, { getHomeMetadata } from "@/components/pages/HomePageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getHomeMetadata(params.region);
}

export default async function RegionHomePage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <HomePageView region={params.region} />;
}
