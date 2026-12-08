import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import CTA from "@/components/sections/CTA";
import IndustriesGrid from "@/components/sections/IndustriesGrid";
import { getIndustries, industriesIntro } from "@/lib/industries-data";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { site } from "@/lib/site";

export function getIndustriesMetadata(region?: RegionCode | null): Metadata {
  return {
    title: "Industries We Serve: Sector-Specific Accounting Expertise",
    description: industriesIntro.subheading,
    alternates: regionAlternates("/industries", region),
  };
}

export default function IndustriesPageView({ region }: { region?: RegionCode | null }) {
  const list = getIndustries(region);

  return (
    <>
      <PageBanner
        eyebrow="Industries We Serve"
        title={industriesIntro.subheading}
        lead={industriesIntro.body}
        breadcrumbs={[{ name: "Industries We Serve" }]}
        region={region}
      />

      <IndustriesGrid compact region={region} />
      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Industries served by ADAS Globus Pro",
          itemListElement: list.map((industry, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: industry.name,
            url: `${site.url}${localizePath(`/industries/${industry.slug}`, region)}`,
          })),
        }}
      />
    </>
  );
}
