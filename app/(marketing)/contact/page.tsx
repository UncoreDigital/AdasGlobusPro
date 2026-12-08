import type { Metadata } from "next";
import ContactPageView, { getContactMetadata } from "@/components/pages/ContactPageView";

export const metadata: Metadata = getContactMetadata(null);

export default async function ContactPage() {
  return <ContactPageView region={null} />;
}
