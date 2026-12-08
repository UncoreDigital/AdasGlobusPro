import type { Metadata } from "next";
import AboutPageView, { getAboutMetadata } from "@/components/pages/AboutPageView";

export const metadata: Metadata = getAboutMetadata(null);

export default async function AboutPage() {
  return <AboutPageView region={null} />;
}
