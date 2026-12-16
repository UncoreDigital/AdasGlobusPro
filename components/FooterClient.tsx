"use client";

import Link from "next/link";
import { useRegion } from "@/components/RegionSwitcher";
import Logo from "@/components/brand/Logo";
import { localizePath } from "@/lib/regions";
import { features, officesForRegion, phoneForRegion, site } from "@/lib/site";

const SERVICE_LINKS = [
  { name: "Accounting and bookkeeping", href: "/services/elite-accounting-solutions" },
  { name: "Tax preparation and review", href: "/services/spectrum-of-taxes" },
  { name: "Audit support", href: "/services/audit-excellence" },
  { name: "Dedicated professionals", href: "/services/dedicated-offshore-professionals" },
  { name: "Full back-office suite", href: "/services/dynamic-solutions-suite" },
  { name: "Accounting roles", href: "/accounting-roles" },
] as const;

const INDUSTRY_LINKS = [
  { name: "Manufacturing", href: "/industries/manufacturing" },
  { name: "Technology and SaaS", href: "/industries/it-software-tech-services" },
  { name: "Hospitality", href: "/industries/hospitality" },
  { name: "Restaurants and QSR", href: "/industries/qsr-restaurants-food-chains" },
  { name: "E-commerce and D2C", href: "/industries/e-commerce" },
] as const;

const COMPANY_LINKS = [
  { name: "About us", href: "/about" },
  { name: "Leadership", href: "/team" },
  { name: "Technology and security", href: "/technology-and-security" },
  ...(features.insights ? [{ name: "Insights", href: "/blog" }] : []),
  { name: "FAQs", href: "/faqs" },
  { name: "Contact", href: "/contact" },
] as const;

const SOCIALS = [
  { name: "LinkedIn", href: site.social.linkedin },
  { name: "Facebook", href: site.social.facebook },
  { name: "Instagram", href: site.social.instagram },
] as const;

export default function FooterClient({ overridePhone }: { overridePhone?: string | null }) {
  const { region, routeRegion } = useRegion();
  const activeRegion = routeRegion ?? region;
  const hrefFor = (href: string) => localizePath(href, routeRegion);
  const activePhone = phoneForRegion(activeRegion, overridePhone);
  const orderedOffices = officesForRegion(activeRegion);

  return (
    <footer className="bg-[#06121F] text-[15px] text-white/70">
      <div className="container py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))]">
          {/* Brand */}
          <div>
            <Link href={hrefFor("/")} className="inline-flex" aria-label={`${site.name} home`}>
              <Logo size="md" tone="inverted" festive />
            </Link>

            <p className="mt-5 max-w-[34ch] text-[14.5px] leading-[1.6] text-white/70">
              Offshore accounting, tax and audit staff for CPA firms in the U.S. and Canada. Led
              by Chartered Accountants.
            </p>

            <ul className="mt-6 flex flex-wrap gap-5">
              {SOCIALS.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[14.5px] font-semibold text-white transition-colors hover:underline hover:underline-offset-4"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <nav aria-label="Services">
            <h3 className="mb-4 text-[14px] font-semibold text-white">Services</h3>
            <ul className="space-y-2.5 text-[14.5px]">
              {SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={hrefFor(link.href)}
                    className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Industries */}
          <nav aria-label="Industries">
            <h3 className="mb-4 text-[14px] font-semibold text-white">Industries</h3>
            <ul className="space-y-2.5 text-[14.5px]">
              {INDUSTRY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={hrefFor(link.href)}
                    className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company">
            <h3 className="mb-4 text-[14px] font-semibold text-white">Company</h3>
            <ul className="space-y-2.5 text-[14.5px]">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={hrefFor(link.href)}
                    className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact — synced with active U.S. / Canada selection */}
          <div>
            <h3 className="mb-4 text-[14px] font-semibold text-white">Contact</h3>
            <ul className="space-y-2.5 text-[14.5px]">
              <li>
                <a
                  href={activePhone.phoneHref}
                  className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  {activePhone.phone}
                </a>
              </li>
              <li>
                <a
                  href={site.emailHref}
                  className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={site.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <Link
                  href={hrefFor("/contact")}
                  className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  Book a call
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Offices — active region ordered first */}
        <ul className="mt-12 grid gap-6 border-t border-white/10 pt-8 text-[14px] leading-[1.55] sm:grid-cols-2 lg:grid-cols-4">
          {orderedOffices.map((office) => (
            <li key={office.id}>
              <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white">
                {office.role}
              </p>
              <p className="text-white/70">{office.address}</p>
              {office.phone && (
                <a
                  href={office.phoneHref}
                  className="mt-1 inline-block text-white/80 transition-colors hover:text-white hover:underline hover:underline-offset-4"
                >
                  {office.phone}
                </a>
              )}
            </li>
          ))}
        </ul>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-[14px] text-white/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-6">
            <li>
              <Link
                href={hrefFor("/privacy-policy")}
                className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
              >
                Privacy policy
              </Link>
            </li>
            <li>
              <Link
                href={hrefFor("/contact")}
                className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
              >
                Contact
              </Link>
            </li>
            <li>
              <a
                href={site.builtBy.url}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white hover:underline hover:underline-offset-4"
              >
                Powered by {site.builtBy.name}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
