import type { Metadata } from "next";
import ServicesPageView, { getServicesMetadata } from "@/components/pages/ServicesPageView";

export const metadata: Metadata = getServicesMetadata(null);

export default function ServicesPage() {
  return <ServicesPageView region={null} />;
}
