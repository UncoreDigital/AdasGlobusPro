import type { Metadata } from "next";
import AccountingRolesPageView, {
  getAccountingRolesMetadata,
} from "@/components/pages/AccountingRolesPageView";

export const metadata: Metadata = getAccountingRolesMetadata(null);

export default function AccountingRolesPage() {
  return <AccountingRolesPageView region={null} />;
}
