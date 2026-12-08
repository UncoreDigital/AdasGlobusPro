import type { Metadata } from "next";
import HomePageView, { getHomeMetadata } from "@/components/pages/HomePageView";

export const metadata: Metadata = getHomeMetadata(null);

export default async function HomePage() {
  return <HomePageView region={null} />;
}
