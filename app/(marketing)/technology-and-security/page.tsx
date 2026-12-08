import type { Metadata } from "next";
import TechnologyPageView, {
  getTechnologyMetadata,
} from "@/components/pages/TechnologyPageView";

export const metadata: Metadata = getTechnologyMetadata(null);

export default function TechnologyPage() {
  return <TechnologyPageView region={null} />;
}
