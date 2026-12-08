import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import AccountingRoles from "@/components/sections/AccountingRoles";
import BusySeason from "@/components/sections/BusySeason";
import CTA from "@/components/sections/CTA";
import CostAdvantage from "@/components/sections/CostAdvantage";
import Coverage from "@/components/sections/Coverage";
import FreeTrial from "@/components/sections/FreeTrial";
import Hero from "@/components/sections/Hero";
import Software from "@/components/sections/Software";
import Testimonials from "@/components/sections/Testimonials";
import TrustCompliance from "@/components/sections/TrustCompliance";
import WhyUs from "@/components/sections/WhyUs";
import Workflow from "@/components/sections/Workflow";
import { homeCta } from "@/lib/content";
import { regionAlternates, schemaAreaServed, type RegionCode } from "@/lib/regions";
import { figure, getSettings, splitFigure } from "@/lib/settings";
import { offices, phoneForRegion, phonesByRegion, site } from "@/lib/site";

export function getHomeMetadata(region?: RegionCode | null): Metadata {
  if (region === "us") {
    return {
      title: { absolute: `${site.name} | Accounting for U.S. CPA and Accounting Firms` },
      description:
        "ADAS Globus Pro gives U.S. CPA firms offshore accountants, bookkeepers and tax preparers trained on US GAAP, IRS returns and SALT inside your own software.",
      alternates: regionAlternates("/", "us"),
    };
  }
  if (region === "ca") {
    return {
      title: { absolute: `${site.name} | Accounting for Canadian CPA and Accounting Firms` },
      description:
        "ADAS Globus Pro gives Canadian CPA firms offshore accountants, bookkeepers and tax preparers trained on CRA compliance, ASPE, T1/T2/T3 and GST/HST.",
      alternates: regionAlternates("/", "ca"),
    };
  }
  return {
    title: { absolute: `${site.name} | ${site.proposition}` },
    description: site.description,
    alternates: regionAlternates("/", null),
  };
}

export default async function HomePageView({ region }: { region?: RegionCode | null }) {
  const settings = await getSettings();

  return (
    <>
      <Hero
        clients={figure(settings.clients)}
        accuracy={figure(settings.accuracy)}
        region={region}
      />
      <BusySeason region={region} />
      <AccountingRoles region={region} />
      <CostAdvantage region={region} />
      <TrustCompliance region={region} />
      <WhyUs region={region} />
      <Workflow />
      <Coverage
        clients={splitFigure(settings.clients)}
        transactions={splitFigure(settings.transactions)}
        region={region}
      />
      <Software region={region} />
      <FreeTrial region={region} />
      <Testimonials region={region} />
      <CTA
        heading={homeCta.heading}
        body={homeCta.body}
        label={homeCta.cta.label}
        href={homeCta.cta.href}
        region={region}
      />

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            "@id": `${site.url}/#organization`,
            name: site.name,
            legalName: site.legalName,
            alternateName: ["AGP", "ADAS Globus Pro", "AdasGlobusPro"],
            description: site.description,
            url: region ? `${site.url}/${region}` : site.url,
            logo: `${site.url}${site.logo}`,
            image: `${site.url}${site.ogImage}`,
            email: site.email,
            telephone: region
              ? phoneForRegion(region).phone
              : [phonesByRegion.us.phone, phonesByRegion.ca.phone],
            foundingDate: String(site.founded),
            slogan: site.tagline,
            sameAs: Object.values(site.social),
            address: offices.map((office) => ({
              "@type": "PostalAddress",
              addressCountry: office.code,
              addressLocality: office.locality,
              streetAddress: office.address,
            })),
            areaServed: schemaAreaServed(region),
            knowsAbout: [
              "Outsourced bookkeeping for CPA firms",
              "Offshore tax preparation staffing",
              "US GAAP",
              "IRS tax preparation",
              "CRA tax preparation",
              "Canadian T1, T2 and T3 returns",
              "Seasonal accounting capacity",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${site.url}/#website`,
            url: site.url,
            name: site.name,
            publisher: { "@id": `${site.url}/#organization` },
          },
        ]}
      />
    </>
  );
}
