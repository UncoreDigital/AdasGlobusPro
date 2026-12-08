import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactPageView, { getContactMetadata } from "@/components/pages/ContactPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getContactMetadata(params.region);
}

export default async function RegionContactPage({ params }: { params: { region: string } }) {
  if (!isRegionCode(params.region)) notFound();
  return <ContactPageView region={params.region} />;
}
