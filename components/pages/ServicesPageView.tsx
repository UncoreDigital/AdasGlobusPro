import type { Metadata } from "next";
import { Check } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import Reveal, { RevealGroup, RevealItem } from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import CTA from "@/components/sections/CTA";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Workflow from "@/components/sections/Workflow";
import { localizePath, regionAlternates, schemaAreaServed, type RegionCode } from "@/lib/regions";
import { getServices, getServicesIntro } from "@/lib/services-data";
import { site } from "@/lib/site";

export function getServicesMetadata(region?: RegionCode | null): Metadata {
  const intro = getServicesIntro(region);
  const title =
    region === "us"
      ? "U.S. Services: Accounting, Tax, Audit & Offshore Staffing"
      : region === "ca"
        ? "Canadian Services: Accounting, CRA Tax, Assurance & Staffing"
        : "Our Expertise: Accounting, Tax, Audit & Hiring Services";

  return {
    title,
    description: intro.body,
    alternates: regionAlternates("/services", region),
  };
}

export default function ServicesPageView({ region }: { region?: RegionCode | null }) {
  const intro = getServicesIntro(region);
  const list = getServices(region);

  return (
    <>
      <PageBanner
        eyebrow="Our Expertise"
        title={intro.subheading}
        lead={intro.body}
        chips={intro.pillars}
        breadcrumbs={[{ name: "Our Expertise" }]}
        region={region}
      />

      <ServicesGrid
        heading="Five Service Lines, One"
        accent="Delivery Standard"
        showCta={false}
        region={region}
      />

      <section className="section bg-white">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <SectionHeading
              eyebrow="What You Get"
              title="The Same Delivery Standard on"
              accent="Every Service Line"
              lead="Whichever line you engage, the operating model underneath it does not change."
            />

            <RevealGroup className="grid gap-4 sm:grid-cols-2">
              {intro.advantages.map((point: string) => (
                <RevealItem
                  key={point}
                  className="flex items-start gap-3 rounded-xl border border-border bg-slate-50 p-5 transition-colors hover:border-accent/50"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                  <span className="text-[14.5px] font-medium leading-snug text-navy-deep">
                    {point}
                  </span>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </section>

      <Workflow />
      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "ADAS Globus Pro service lines",
          itemListElement: list.map((service, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name: service.name,
              description: service.summary,
              url: `${site.url}${localizePath(`/services/${service.slug}`, region)}`,
              areaServed: schemaAreaServed(region),
              provider: { "@id": `${site.url}/#organization` },
            },
          })),
        }}
      />
    </>
  );
}
