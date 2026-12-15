"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MessageSquare, Moon, Send } from "lucide-react";
import CountUp from "@/components/CountUp";
import Reveal, { RevealGroup, RevealItem } from "@/components/Reveal";
import { getCoverageContent } from "@/lib/content";
import { EASE } from "@/lib/motion";
import type { RegionCode } from "@/lib/regions";
import { timeZonesForRegion } from "@/lib/site";
import { cn } from "@/lib/utils";

const CYCLE_ICONS = [Send, Moon, CheckCircle2, MessageSquare] as const;

export default function Coverage({
  clients,
  transactions,
  accuracy,
  region,
}: {
  clients: { value: number; suffix: string } | null;
  transactions: { value: number; suffix: string } | null;
  accuracy: string;
  region?: RegionCode | null;
}) {
  const content = getCoverageContent(region);
  const zones = timeZonesForRegion(region);

  return (
    <section className="section relative overflow-hidden bg-navy-deep">
      <div className="absolute inset-0 bg-grid opacity-[0.35]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/3 transform-gpu rounded-full opacity-25 blur-[130px]"
        style={{ backgroundImage: "var(--gradient-brand)" }}
        aria-hidden="true"
      />

      <div className="container relative">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="eyebrow eyebrow-on-dark mb-4">{content.eyebrow}</span>
            <h2 className="text-[1.75rem] font-extrabold leading-[1.15] text-white sm:text-4xl lg:text-[2.6rem]">
              {content.heading}{" "}
              <span className="text-gradient-accent-on-dark">{content.accent}</span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.75] text-white/70">
              {content.subheading}
            </p>
          </Reveal>
        </div>

        {/* The overnight cycle */}
        <div className="relative mt-14">
          {/* Continuous timeline rail behind step nodes on desktop */}
          <div
            className="pointer-events-none absolute left-[2.5rem] right-[2.5rem] top-[1.375rem] hidden h-px lg:block"
            style={{
              backgroundImage:
                "linear-gradient(90deg, hsl(var(--sky) / 0.35) 0%, hsl(var(--accent) / 0.65) 50%, hsl(var(--emerald-mint) / 0.55) 100%)",
            }}
            aria-hidden="true"
          />

          <RevealGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {content.cycle.map((stage, i) => {
              const Icon = CYCLE_ICONS[i] ?? Send;
              return (
                <RevealItem key={stage.label} className="group relative flex flex-col">
                  {/* Step node + time row */}
                  <div className="relative z-10 mb-4 flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-[#072348] text-accent-light ring-4 ring-navy-deep transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-navy-deep">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#072348]/95 px-3 py-1 backdrop-blur-sm">
                      <span className="font-display text-[12.5px] font-bold text-white">
                        {stage.time}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-accent/70" aria-hidden="true" />
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-sky-light/85">
                        {stage.zone}
                      </span>
                    </div>
                  </div>

                  {/* Card body — frosted dark surface keeps copy crisp over grid & snow */}
                  <div className="relative flex flex-1 flex-col rounded-2xl border border-white/10 bg-[#072247]/85 p-6 text-left backdrop-blur-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent/40 group-hover:bg-[#092954]/90">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-[1.125rem] font-bold tracking-tight text-white">
                        {stage.label}
                      </h3>
                      <span className="font-display text-[12px] font-bold tabular-nums text-white/25">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <p className="mt-2.5 text-[14px] leading-[1.68] text-white/75">
                      {stage.body}
                    </p>
                  </div>
                </RevealItem>
              );
            })}
          </RevealGroup>

          <Reveal className="mt-10 flex justify-center">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-6 py-2.5 text-center font-display text-[14.5px] font-semibold text-white/90 sm:text-[15.5px]">
              <ArrowRight className="h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
              {content.tagline}
            </p>
          </Reveal>
        </div>

        {/* Live clocks */}
        <Reveal className="mt-16">
          <p className="text-center text-[13px] font-semibold text-white/50">
            {content.kicker}
          </p>
          <div
            className={cn(
              "mt-6 grid gap-4 sm:grid-cols-2",
              zones.length === 4 ? "lg:grid-cols-4" : "sm:grid-cols-3 lg:grid-cols-5"
            )}
          >
            {zones.map((zone) => (
              <div
                key={zone.abbr}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-5 text-center transition-colors duration-300 hover:border-accent/30 hover:bg-white/[0.07]"
              >
                <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-accent-light">
                  {zone.label}
                </p>
                <Clock timezone={zone.tz} label={zone.abbr} />
                <p className="mt-1.5 text-[11.5px] text-white/45">{zone.cities}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Figures */}
        <Reveal className="mt-14">
          <div className="grid gap-8 rounded-2xl border border-white/10 bg-white/[0.03] p-8 sm:grid-cols-3 sm:divide-x sm:divide-white/10 sm:p-10">
            <div className="text-center">
              <p className="font-display text-4xl font-extrabold text-white sm:text-5xl">
                {clients ? <CountUp value={clients.value} suffix={clients.suffix} /> : "—"}
              </p>
              <p className="mt-2 text-[13.5px] text-white/55">
                Businesses and firms served
              </p>
            </div>
            <div className="text-center">
              <p className="font-display text-4xl font-extrabold text-white sm:text-5xl">
                {transactions ? (
                  <CountUp value={transactions.value} suffix={transactions.suffix} />
                ) : (
                  "—"
                )}
              </p>
              <p className="mt-2 text-[13.5px] text-white/55">
                Transactions processed monthly
              </p>
            </div>
            <div className="text-center">
              <p className="font-display text-4xl font-extrabold text-white sm:text-5xl">
                {accuracy}
              </p>
              <p className="mt-2 text-[13.5px] text-white/55">
                Accuracy &amp; on-time commitment
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Clock({ timezone, label }: { timezone: string; label: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: timezone,
      }).format(new Date());

    setTime(format());
    const id = setInterval(() => setTime(format()), 30_000);
    return () => clearInterval(id);
  }, [timezone]);

  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="mt-3 font-display text-2xl font-extrabold tabular-nums text-white"
    >
      {time ?? "--:--"}
      <span className="ml-1.5 text-[12px] font-semibold text-white/40">{label}</span>
    </motion.p>
  );
}
