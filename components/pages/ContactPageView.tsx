import type { Metadata } from "next";
import { CalendarDays, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import CountryCode from "@/components/CountryCode";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import Reveal, { RevealGroup, RevealItem } from "@/components/Reveal";
import { Button } from "@/components/ui/Button";
import {
  localizePath,
  regionAlternates,
  type RegionCode,
} from "@/lib/regions";
import { bookingPageExists, bookingUrl, getSettings } from "@/lib/settings";
import { offices, officesForRegion, phoneForRegion, site } from "@/lib/site";

export function getContactMetadata(region?: RegionCode | null): Metadata {
  const title =
    region === "us"
      ? "Talk to Us: Staffing for U.S. CPA and Accounting Firms"
      : region === "ca"
        ? "Talk to Us: Staffing for Canadian CPA and Accounting Firms"
        : "Talk to Us: Staffing for U.S. and Canadian CPA and Accounting Firms";

  return {
    title,
    description:
      "Tell us your volumes, your software and your review protocol. A senior member of the advisory team responds within one business day with a proposed engagement structure.",
    alternates: regionAlternates("/contact", region),
  };
}

export default async function ContactPageView({ region }: { region?: RegionCode | null }) {
  const settings = await getSettings();
  const phoneLines = region
    ? [phoneForRegion(region, settings.phone)]
    : [phoneForRegion("us", settings.phone), phoneForRegion("ca")];
  const northAmericanOffices = officesForRegion(region).filter((office) => office.code !== "IN");
  const deliveryCentres = offices.filter((office) => office.code === "IN");
  const canonicalUrl = `${site.url}${localizePath("/contact", region)}`;

  const candidate = bookingUrl(settings.calendly);
  const booking = candidate && (await bookingPageExists(candidate)) ? candidate : null;

  return (
    <>
      <PageBanner
        eyebrow="Talk to Us"
        title="Tell Us the Role You Cannot Fill"
        lead="Not a sales script. Tell us the role, the volumes, the software and the review standard you work to, and we will come back with a cost and a start date, or tell you honestly if we are not the right fit. Then prove it with three days of free work."
        breadcrumbs={[{ name: "Talk to Us" }]}
        region={region}
      />

      <section className="section bg-white">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <Reveal>
              <h2 className="text-2xl font-extrabold text-navy-deep">Send us the details</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
                Fields marked <span className="text-accent-dark">*</span> are required.
              </p>
              <div className="mt-8">
                <ContactForm region={region} />
              </div>
            </Reveal>

            <aside className="space-y-5">
              {booking ? (
                <Reveal className="rounded-2xl border border-border bg-white p-7 shadow-soft">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                    Book a call
                  </h2>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
                    Prefer to talk it through? Pick a time that suits you and a senior
                    member of the advisory team will be on the call.
                  </p>
                  <Button href={booking} variant="brand" className="mt-5 w-full">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    Schedule a meeting
                  </Button>
                </Reveal>
              ) : null}

              <Reveal className="rounded-2xl border border-border bg-slate-50 p-7">
                <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  Direct lines
                </h2>
                <ul className="mt-5 space-y-4">
                  <li>
                    <a
                      href={site.emailHref}
                      className="group flex items-center gap-3.5 text-[14.5px] font-medium text-navy-deep transition-colors hover:text-brand"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-brand shadow-soft">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      {site.email}
                    </a>
                  </li>
                  {phoneLines.map((line) => (
                    <li key={line.phoneHref}>
                      <a
                        href={line.phoneHref}
                        className="group flex items-center gap-3.5 text-[14.5px] font-medium text-navy-deep transition-colors hover:text-brand"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-brand shadow-soft">
                          <Phone className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>
                          {phoneLines.length > 1 && (
                            <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                              {line.label}
                            </span>
                          )}
                          {line.phone}
                        </span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={site.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center gap-3.5 text-[14.5px] font-medium text-navy-deep transition-colors hover:text-brand"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald shadow-soft">
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      </span>
                      WhatsApp
                    </a>
                  </li>
                </ul>

                <p className="mt-6 flex items-start gap-2.5 border-t border-border pt-5 text-[13px] leading-relaxed text-ink-muted">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" aria-hidden="true" />
                  Time-zone aligned delivery with extended support beyond standard business
                  hours. Response within one business day.
                </p>
              </Reveal>

              <RevealGroup className="space-y-4">
                {northAmericanOffices.map((office) => (
                  <RevealItem
                    key={office.id}
                    className="rounded-2xl border border-border bg-white p-6"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-dark">
                      {office.role}
                    </p>
                    <h3 className="mt-2 flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-[0.14em] text-navy-deep">
                      <CountryCode code={office.code} />
                      {office.city}
                    </h3>
                    <p className="mt-3 flex gap-2.5 text-[13.5px] leading-relaxed text-ink-muted">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      {office.address}
                    </p>
                    {office.phone && (
                      <a
                        href={office.phoneHref}
                        className="mt-2.5 inline-block text-[13.5px] font-semibold text-brand hover:text-brand-light"
                      >
                        {office.phone}
                      </a>
                    )}
                  </RevealItem>
                ))}

                <RevealItem className="rounded-2xl border border-border bg-white p-6">
                  <h3 className="flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-[0.14em] text-navy-deep">
                    <CountryCode code="IN" />
                    Ahmedabad, India
                  </h3>
                  <ul className="mt-4 space-y-4 border-t border-border pt-4">
                    {deliveryCentres.map((office) => (
                      <li key={office.id}>
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-dark">
                          {office.role}
                        </p>
                        <p className="mt-1.5 flex gap-2.5 text-[13.5px] leading-relaxed text-ink-muted">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          {office.address}
                        </p>
                      </li>
                    ))}
                  </ul>
                </RevealItem>
              </RevealGroup>
            </aside>
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: canonicalUrl,
          mainEntity: {
            "@id": `${site.url}/#organization`,
            "@type": "Organization",
            name: site.name,
            contactPoint: phoneLines.map((line, i) => ({
              "@type": "ContactPoint",
              telephone: line.phone,
              email: site.email,
              contactType: "sales",
              areaServed: region ? (region === "ca" ? ["CA"] : ["US"]) : i === 0 ? ["US"] : ["CA"],
              availableLanguage: "English",
            })),
          },
        }}
      />
    </>
  );
}
