import type { Metadata } from "next";
import TeamPageView, { getTeamMetadata } from "@/components/pages/TeamPageView";

export const metadata: Metadata = getTeamMetadata(null);

export default async function TeamPage() {
  return <TeamPageView region={null} />;
}
