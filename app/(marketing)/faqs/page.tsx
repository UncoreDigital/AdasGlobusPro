import type { Metadata } from "next";
import FaqsPageView, { getFaqsMetadata } from "@/components/pages/FaqsPageView";

export const metadata: Metadata = getFaqsMetadata(null);

export default function FaqsPage() {
  return <FaqsPageView region={null} />;
}
