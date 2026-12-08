import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import AccountingRoles from "@/components/sections/AccountingRoles";
import CostAdvantage from "@/components/sections/CostAdvantage";
import CTA from "@/components/sections/CTA";
import EngagementModels from "@/components/sections/EngagementModels";
import FreeTrial from "@/components/sections/FreeTrial";
import { getAccountingRoles, rolesIntro } from "@/lib/content";
import { regionAlternates, type RegionCode } from "@/lib/regions";
import { site } from "@/lib/site";

export function getAccountingRolesMetadata(region?: RegionCode | null): Metadata {
  const title =
    region === "us"
      ? "The Roles We Support: Accounting Staffing for U.S. CPA Firms"
      : region === "ca"
        ? "The Roles We Support: Accounting Staffing for Canadian CPA Firms"
        : "The Roles We Support: Accounting Staffing for U.S. and Canadian CPA Firms";

  return {
    title,
    description:
      "Bookkeepers, accountants, tax preparers, reviewers, AP/AR, payroll and audit support: trained professionals who work inside your software. Part-time, full-time or seasonal.",
    alternates: regionAlternates("/accounting-roles", region),
  };
}

export default function AccountingRolesPageView({ region }: { region?: RegionCode | null }) {
  const roles = getAccountingRoles(region);
  const canonicalUrl = region ? `${site.url}/${region}/accounting-roles` : `${site.url}/accounting-roles`;

  return (
    <>
      <PageBanner
        eyebrow="Part-Time · Full-Time · Seasonal"
        title="The Roles We Support"
        lead={rolesIntro.lead}
        breadcrumbs={[{ name: "Accounting Roles" }]}
        region={region}
      />

      <AccountingRoles showCta={false} showEngagements={false} region={region} />
      <EngagementModels />
      <CostAdvantage region={region} />
      <FreeTrial region={region} />
      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Accounting roles staffed by ADAS Globus Pro",
          url: canonicalUrl,
          itemListElement: roles.map((role, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: role.name,
            description: role.body,
          })),
        }}
      />
    </>
  );
}
