import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountingRolesPageView, {
  getAccountingRolesMetadata,
} from "@/components/pages/AccountingRolesPageView";
import { isRegionCode } from "@/lib/regions";

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  if (!isRegionCode(params.region)) return {};
  return getAccountingRolesMetadata(params.region);
}

export default function RegionAccountingRolesPage({
  params,
}: {
  params: { region: string };
}) {
  if (!isRegionCode(params.region)) notFound();
  return <AccountingRolesPageView region={params.region} />;
}
