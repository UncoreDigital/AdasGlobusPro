import type { Metadata } from "next";
import IndustriesPageView, { getIndustriesMetadata } from "@/components/pages/IndustriesPageView";

export const metadata: Metadata = getIndustriesMetadata(null);

export default function IndustriesPage() {
  return <IndustriesPageView region={null} />;
}
