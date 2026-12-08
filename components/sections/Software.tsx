import Image from "next/image";
import Reveal, { RevealGroup, RevealItem } from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { getSoftwareStack, getTechnologyTeaser, type SoftwareTool } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

function Tool({ tool, className }: { tool: SoftwareTool; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-16 shrink-0 items-center justify-center rounded-xl border border-border bg-white px-7 transition-colors",
        className
      )}
    >
      {tool.logo ? (
        <Image
          src={tool.logo}
          alt={tool.name}
          width={220}
          height={80}
          className="h-9 w-auto max-w-[8rem] object-contain"
        />
      ) : (
        <span className="whitespace-nowrap font-display text-[15px] font-bold text-navy-deep/70">
          {tool.name}
        </span>
      )}
    </span>
  );
}

export default function Software({
  variant = "marquee",
  region,
}: {
  variant?: "marquee" | "grouped";
  region?: RegionCode | null;
}) {
  const stack = getSoftwareStack(region);
  const teaser = getTechnologyTeaser(region);

  if (variant === "grouped") {
    return (
      <section className="section bg-white">
        <div className="container">
          <SectionHeading
            eyebrow={teaser.eyebrow}
            title={teaser.title}
            accent={teaser.accent}
            lead={teaser.body}
            align="center"
          />

          <RevealGroup className="mt-14 grid gap-5 sm:grid-cols-2">
            {Object.entries(stack).map(([category, tools]) => (
              <RevealItem
                key={category}
                className="rounded-xl border border-border bg-slate-50 p-7 transition-colors hover:border-accent/50"
              >
                <h3 className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand">
                  {category}
                </h3>
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {tools.map((tool) => (
                    <li key={tool.name}>
                      <Tool tool={tool} className="h-14 px-5" />
                    </li>
                  ))}
                </ul>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal className="mt-8">
            <p className="text-center text-[13.5px] text-ink-muted">
              Running something not listed? Say so on the call. The list is what we are
              asked for most, not the limit of what we work in.
            </p>
          </Reveal>
        </div>
      </section>
    );
  }

  const flat = Object.values(stack).flat();
  const half = Math.ceil(flat.length / 2);
  const rows = [flat.slice(0, half), flat.slice(half)];

  return (
    <section className="section-tight overflow-hidden bg-white">
      <div className="container">
        <SectionHeading
          eyebrow={teaser.eyebrow}
          title={teaser.title}
          accent={teaser.accent}
          lead={teaser.body}
          align="center"
        />
      </div>

      <Reveal className="mt-12 space-y-4">
        {rows.map((row, i) => (
          <div key={i} className="mask-fade-x pause-on-hover flex overflow-hidden">
            <div
              className={`flex shrink-0 gap-4 pr-4 ${
                i === 0 ? "animate-marquee" : "animate-marquee-reverse"
              }`}
            >
              {[...row, ...row, ...row].map((tool, j) => (
                <Tool
                  key={`${tool.name}-${j}`}
                  tool={tool}
                  className="hover:border-brand/30"
                />
              ))}
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
