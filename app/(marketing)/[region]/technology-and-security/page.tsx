import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TechnologyPageView, {
  getTechnologyMetadata,
} from "@/components/pages/TechnologyPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getTechnologyMetadata(params.region);
}

export default function RegionTechnologyPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <TechnologyPageView region={params.region} />;
}
