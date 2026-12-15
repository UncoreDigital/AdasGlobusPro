import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { getCostAdvantageContent } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";

export default function CostAdvantage({ region }: { region?: RegionCode | null }) {
  const content = getCostAdvantageContent(region);

  return (
    <section className="section bg-[#FBFCFB]">
      <div className="container">
        <Reveal>
          <div className="grid overflow-hidden rounded-[10px] border border-border bg-white shadow-soft lg:grid-cols-2">
            {/* Left tinted stat card */}
            <div className="relative flex flex-col items-start justify-start gap-4 bg-[#E5F1F2] p-8 sm:p-12 lg:p-14">
              {/* 2x2 decorative glass tiles in top-right corner */}
              <span
                className="pointer-events-none absolute right-0 top-0 grid grid-cols-2 grid-rows-2"
                aria-hidden="true"
              >
                <i className="h-11 w-11 bg-[#00A3A3]/20" />
                <i className="h-11 w-11 bg-white" />
                <i className="col-start-2 h-11 w-11 border border-[#005E6D]/25" />
              </span>

              <p className="relative text-[15px] font-semibold text-teal-deep">{content.eyebrow}</p>

              <p className="relative font-display text-[4.5rem] font-light leading-[0.9] tracking-[-0.055em] text-navy-deep sm:text-[6.5rem] lg:text-[7.5rem]">
                {content.stat}
              </p>

              <p className="relative max-w-[22ch] text-[1.25rem] leading-[1.3] tracking-[-0.01em] text-navy-deep sm:text-[1.55rem]">
                {content.lede}
              </p>

              <p className="relative mb-2 max-w-[44ch] text-[15px] leading-[1.6] text-ink-muted">
                {content.body}
              </p>

              <Link
                href={localizePath("/contact", region)}
                className="group inline-flex h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-teal px-7 text-[15.5px] font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-deep hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 active:scale-[0.98]"
              >
                {content.ctaLabel}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Right avoided-costs list */}
            <div className="p-8 sm:p-12 lg:p-14">
              <h2 className="text-[1.25rem] font-semibold tracking-tight text-navy-deep">
                {content.heading}
              </h2>

              <ul className="mt-7 divide-y divide-border border-y border-border">
                {content.avoided.map((entry) => (
                  <li key={entry.item} className="flex flex-col gap-0.5 py-3.5">
                    <span className="text-[16px] font-semibold text-navy-deep">{entry.item}</span>
                    <span className="text-[15px] leading-[1.45] text-ink-muted">{entry.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
