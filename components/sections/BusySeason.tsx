import { ArrowRight, TrendingUp } from "lucide-react";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/Button";
import { getBusySeasonContent } from "@/lib/content";
import { fadeLeft, fadeRight } from "@/lib/motion";
import { localizePath, type RegionCode } from "@/lib/regions";

/**
 * The busy-season argument.
 */
export default function BusySeason({ region }: { region?: RegionCode | null }) {
  const content = getBusySeasonContent(region);
  const contactHref = localizePath("/contact?interest=Busy-season+surge+capacity", region);

  return (
    <section className="section relative overflow-hidden bg-slate-50">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal variants={fadeRight}>
            <span className="eyebrow mb-4">{content.eyebrow}</span>
            <h2 className="text-[1.75rem] font-extrabold leading-[1.15] text-navy-deep sm:text-4xl lg:text-[2.75rem]">
              The Four Months That{" "}
              <span className="text-gradient-accent">{content.accentHeading}</span>
            </h2>
          </Reveal>

          <Reveal variants={fadeLeft} className="lg:pt-9">
            <p className="text-[15.5px] leading-[1.8] text-ink-muted">{content.body}</p>

            <div className="mt-6 rounded-xl border-l-[3px] border-accent bg-white p-6 shadow-soft">
              <p className="flex gap-3 text-[15px] leading-[1.75] text-navy-deep">
                <TrendingUp className="mt-1 h-5 w-5 shrink-0 text-accent-dark" aria-hidden="true" />
                {content.resolution}
              </p>
            </div>

            <Button href={contactHref} size="lg" className="mt-8">
              Plan your season
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
