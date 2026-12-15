import { ArrowRight, TrendingUp } from "lucide-react";
import Reveal from "@/components/Reveal";
import WorkloadChart from "@/components/sections/WorkloadChart";
import { Button } from "@/components/ui/Button";
import { getBusySeasonContent } from "@/lib/content";
import { fadeLeft, fadeRight } from "@/lib/motion";
import { localizePath, type RegionCode } from "@/lib/regions";

/**
 * The busy-season argument paired with the monthly workload chart.
 */
export default function BusySeason({ region }: { region?: RegionCode | null }) {
  const content = getBusySeasonContent(region);
  const contactHref = localizePath("/contact?interest=Busy-season+surge+capacity", region);

  return (
    <section className="section relative overflow-hidden border-b border-border/60 bg-[#F3F6F7]">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <Reveal variants={fadeRight}>
            <span className="eyebrow mb-4">{content.eyebrow}</span>
            <h2 className="text-[2rem] font-light leading-[1.1] tracking-[-0.025em] text-navy-deep sm:text-4xl lg:text-[2.75rem]">
              The Four Months That{" "}
              <strong className="font-bold text-navy-deep">{content.accentHeading}</strong>
            </h2>

            <p className="mt-5 text-[15.5px] leading-[1.75] text-ink-muted">{content.body}</p>

            <div className="mt-6 rounded-xl border border-teal/20 bg-[#E5F1F2]/80 p-5">
              <p className="flex gap-3 text-[14.5px] leading-[1.7] text-navy-deep">
                <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
                <span>{content.resolution}</span>
              </p>
            </div>

            <div className="mt-7">
              <Button href={contactHref} variant="teal" size="lg">
                Plan your season
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <Reveal variants={fadeLeft}>
            <WorkloadChart region={region} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
