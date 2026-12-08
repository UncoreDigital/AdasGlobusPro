import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TeamPageView, { getTeamMetadata } from "@/components/pages/TeamPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getTeamMetadata(params.region);
}

export default async function RegionTeamPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <TeamPageView region={params.region} />;
}
