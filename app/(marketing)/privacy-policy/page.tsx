import type { Metadata } from "next";
import PrivacyPolicyPageView, {
  getPrivacyPolicyMetadata,
} from "@/components/pages/PrivacyPolicyPageView";

export const metadata: Metadata = getPrivacyPolicyMetadata(null);

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyPageView region={null} />;
}
