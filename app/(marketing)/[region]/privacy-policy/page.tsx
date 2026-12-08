import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrivacyPolicyPageView, {
  getPrivacyPolicyMetadata,
} from "@/components/pages/PrivacyPolicyPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getPrivacyPolicyMetadata(params.region);
}

export default function RegionPrivacyPolicyPage({
  params,
}: {
  params: { region: string };
}) {
  if (!isRegionCode(params.region)) notFound();
  return <PrivacyPolicyPageView region={params.region} />;
}
