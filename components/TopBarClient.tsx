"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Flag from "@/components/Flag";
import { useRegion } from "@/components/RegionSwitcher";
import { getRegion, regions } from "@/lib/regions";
import { features, officeForRegion, phoneForRegion, site } from "@/lib/site";

export default function TopBarClient({ overridePhone }: { overridePhone?: string | null }) {
  const { region, routeRegion, setRegion } = useRegion();
  const activeRegion = routeRegion ?? region;
  const activeOffice = officeForRegion(activeRegion);
  const activePhone = phoneForRegion(activeRegion, overridePhone);
  const current = getRegion(region);
  const other = regions.find((r) => r.code !== region) ?? regions[1];

  const label = routeRegion
    ? current.topBarLabel
    : "Serving CPA Firms Across the U.S. and Canada";

  return (
    <div
      data-ga-place="top_bar"
      className="hidden h-10 items-center border-b border-white/10 bg-navy-deep text-white md:flex"
    >
      <div className="container flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <a
            href={activePhone.phoneHref}
            className="flex items-center gap-2 text-[12.5px] text-white/75 transition-colors hover:text-accent-light"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {activePhone.phone}
          </a>
          <a
            href={site.emailHref}
            className="flex items-center gap-2 text-[12.5px] text-white/75 transition-colors hover:text-accent-light"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {site.email}
          </a>
        </div>

        <div className="flex items-center gap-5">
          <span className="hidden items-center gap-2 text-[12.5px] text-white/60 lg:flex">
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {activeOffice.city}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-light">
            {label}
          </span>
          {features.regionSwitcher && (
            <button
              type="button"
              onClick={() => setRegion(other.code)}
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-white/80 transition-colors hover:border-accent/60 hover:text-white xl:inline-flex"
            >
              <Flag code={other.iso} className="h-2.5 shadow-none" />
              Switch to {other.short}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
