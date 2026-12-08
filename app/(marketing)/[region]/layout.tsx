import { notFound } from "next/navigation";
import { isRegionCode, regionCodes } from "@/lib/regions";

export function generateStaticParams() {
  return regionCodes.map((region) => ({ region }));
}

export default function RegionLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { region: string };
}) {
  if (!isRegionCode(params.region)) notFound();
  return children;
}
