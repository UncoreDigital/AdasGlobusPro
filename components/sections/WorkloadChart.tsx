"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import type { RegionCode } from "@/lib/regions";

type MonthDatum = {
  month: string;
  full: string;
  base: number;
  seasonal: number;
};

const US_WORKLOAD: MonthDatum[] = [
  { month: "Jan", full: "January", base: 100, seasonal: 70 },
  { month: "Feb", full: "February", base: 100, seasonal: 90 },
  { month: "Mar", full: "March", base: 100, seasonal: 110 },
  { month: "Apr", full: "April", base: 100, seasonal: 100 },
  { month: "May", full: "May", base: 100, seasonal: 5 },
  { month: "Jun", full: "June", base: 90, seasonal: 0 },
  { month: "Jul", full: "July", base: 85, seasonal: 0 },
  { month: "Aug", full: "August", base: 90, seasonal: 0 },
  { month: "Sep", full: "September", base: 100, seasonal: 10 },
  { month: "Oct", full: "October", base: 100, seasonal: 15 },
  { month: "Nov", full: "November", base: 90, seasonal: 0 },
  { month: "Dec", full: "December", base: 95, seasonal: 0 },
];

const CA_WORKLOAD: MonthDatum[] = [
  { month: "Jan", full: "January", base: 100, seasonal: 15 },
  { month: "Feb", full: "February", base: 100, seasonal: 60 },
  { month: "Mar", full: "March", base: 100, seasonal: 90 },
  { month: "Apr", full: "April", base: 100, seasonal: 110 },
  { month: "May", full: "May", base: 100, seasonal: 20 },
  { month: "Jun", full: "June", base: 100, seasonal: 25 },
  { month: "Jul", full: "July", base: 90, seasonal: 0 },
  { month: "Aug", full: "August", base: 85, seasonal: 0 },
  { month: "Sep", full: "September", base: 95, seasonal: 0 },
  { month: "Oct", full: "October", base: 95, seasonal: 0 },
  { month: "Nov", full: "November", base: 90, seasonal: 0 },
  { month: "Dec", full: "December", base: 100, seasonal: 0 },
];

const Y_MAX = 230;
const BASELINE = 100;

export default function WorkloadChart({ region }: { region?: RegionCode | null }) {
  const rows = region === "ca" ? CA_WORKLOAD : US_WORKLOAD;
  const [hovered, setHovered] = useState<number | null>(null);

  const peakIndex = rows.reduce(
    (best, row, i) => (row.base + row.seasonal > rows[best].base + rows[best].seasonal ? i : best),
    0
  );

  const W = 540;
  const H = 260;
  const pad = { t: 28, r: 10, b: 28, l: 34 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const y = (v: number) => pad.t + plotH * (1 - v / Y_MAX);
  const band = plotW / rows.length;
  const barW = Math.min(22, band * 0.54);

  const activeDatum = hovered !== null ? rows[hovered] : null;
  const peakDatum = rows[peakIndex];
  const peakRatio = ((peakDatum.base + peakDatum.seasonal) / BASELINE).toFixed(1);

  return (
    <figure className="relative rounded-[10px] border border-border bg-white p-6 shadow-soft sm:p-8">
      <figcaption className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-display text-[17px] font-bold text-navy-deep">
            Preparer workload by month
          </p>
          <p className="mt-1 text-[13px] text-ink-muted">
            Illustrative. 100 is the team you can keep busy all year.
          </p>
        </div>

        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] font-medium text-ink-muted">
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#2F64A8]" aria-hidden="true" />
            Year-round team
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#00A3A3]" aria-hidden="true" />
            Seasonal staff
          </li>
        </ul>
      </figcaption>

      <div className="relative mt-5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label={`Monthly preparer workload peaking at ${peakRatio}x year-round capacity in ${peakDatum.full}`}
          onMouseLeave={() => setHovered(null)}
        >
          {/* Horizontal gridlines */}
          {[0, 50, 100, 150, 200].map((v) => (
            <g key={v}>
              <line
                x1={pad.l}
                x2={W - pad.r}
                y1={y(v)}
                y2={y(v)}
                stroke={v === BASELINE ? "rgba(4, 27, 60, 0.22)" : "rgba(4, 27, 60, 0.08)"}
                strokeDasharray={v === BASELINE ? "4 4" : undefined}
                strokeWidth={1}
              />
              <text
                x={pad.l - 8}
                y={y(v) + 4}
                textAnchor="end"
                className="fill-ink-muted text-[10.5px] tabular-nums"
              >
                {v}
              </text>
            </g>
          ))}

          {/* Baseline annotation */}
          <text
            x={pad.l + band * 7.8}
            y={y(BASELINE) - 7}
            textAnchor="middle"
            className="fill-ink-muted text-[10.5px] font-medium"
          >
            Year-round capacity
          </text>

          {/* Peak annotation */}
          <text
            x={pad.l + band * (peakIndex + 0.5)}
            y={y(peakDatum.base + peakDatum.seasonal) - 10}
            textAnchor="middle"
            className="fill-teal-deep text-[11px] font-bold"
          >
            {peakRatio}× capacity
          </text>

          {/* Bars */}
          {rows.map((row, i) => {
            const cx = pad.l + band * (i + 0.5);
            const x = cx - barW / 2;
            const total = row.base + row.seasonal;
            const isActive = hovered === i;
            const isDimmed = hovered !== null && !isActive;

            const baseTop = y(row.base);
            const baseBottom = y(0);
            const baseH = Math.max(0, baseBottom - baseTop);

            const gap = row.seasonal > 0 ? 2 : 0;
            const seasTop = y(total);
            const seasBottom = baseTop - gap;
            const seasH = Math.max(0, seasBottom - seasTop);

            return (
              <g
                key={row.month}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                className="cursor-pointer outline-none"
                style={{ opacity: isDimmed ? 0.45 : 1, transition: "opacity 180ms ease" }}
              >
                {/* Invisible full-column hit target */}
                <rect x={pad.l + band * i} y={pad.t} width={band} height={plotH} fill="transparent" />

                {/* Year-round blue bar */}
                <motion.rect
                  x={x}
                  width={barW}
                  rx={row.seasonal > 0 ? 1.5 : 3}
                  fill="#2F64A8"
                  initial={{ y: baseBottom, height: 0 }}
                  whileInView={{ y: baseTop, height: baseH }}
                  viewport={{ once: true, margin: "0px 0px -4% 0px" }}
                  transition={{ duration: 0.55, delay: i * 0.03, ease: EASE }}
                />

                {/* Seasonal teal bar */}
                {row.seasonal > 0 && (
                  <motion.rect
                    x={x}
                    width={barW}
                    rx={3}
                    fill="#00A3A3"
                    initial={{ y: seasBottom, height: 0 }}
                    whileInView={{ y: seasTop, height: seasH }}
                    viewport={{ once: true, margin: "0px 0px -4% 0px" }}
                    transition={{ duration: 0.55, delay: i * 0.03 + 0.14, ease: EASE }}
                  />
                )}

                {/* Month label */}
                <text
                  x={cx}
                  y={H - 8}
                  textAnchor="middle"
                  className={
                    isActive
                      ? "fill-navy-deep text-[11px] font-bold"
                      : "fill-ink-muted text-[10.5px] font-medium"
                  }
                >
                  {row.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Subtle interactive detail footer */}
        <div className="mt-3 flex min-h-[2.25rem] items-center justify-between gap-4 rounded-lg bg-[#FBFCFB] px-3.5 py-2 text-[12.5px] text-ink-muted ring-1 ring-inset ring-border/70">
          {activeDatum ? (
            <>
              <span className="font-semibold text-navy-deep">{activeDatum.full}</span>
              <span className="flex flex-wrap items-center gap-4 tabular-nums">
                <span>
                  Year-round: <strong className="text-[#2F64A8]">{activeDatum.base}</strong>
                </span>
                <span>
                  Seasonal: <strong className="text-teal-deep">{activeDatum.seasonal}</strong>
                </span>
                <span>
                  Total:{" "}
                  <strong className="text-navy-deep">
                    {activeDatum.base + activeDatum.seasonal}
                  </strong>
                </span>
              </span>
            </>
          ) : (
            <>
              <span>Hover any month to inspect year-round vs. seasonal capacity</span>
              <span className="font-semibold text-teal-deep">
                Peak ({peakDatum.month}): {peakDatum.base + peakDatum.seasonal}
              </span>
            </>
          )}
        </div>
      </div>
    </figure>
  );
}

