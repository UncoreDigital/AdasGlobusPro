"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";

const HALF_W = 30;
const HALF_D = 17.32;
const BLOCK_H = 34;

const COLUMNS: readonly [number, number, number, number][] = [
  [0, 4, 1, 1],
  [0, 2, 2, 1],
  [2, 4, 1, 1],
  [0, 0, 3, 1],
  [2, 2, 3, 1],
  [4, 4, 2, 1],
  [2, 0, 4, 1],
  [4, 2, 3, 1],
  [4, 0, 5, 2],
];

const SLABS: readonly [number, number, number, string][] = [
  [0.9, 0.2, 6.6, "0s"],
  [3.5, -1.1, 8.4, "-2.4s"],
  [-0.9, 2.4, 4.4, "-4.6s"],
];

const BG_TILES: readonly [number, number, "s" | "l"][] = [
  [-4, -3, "s"],
  [-3, -3, "l"],
  [2, -4, "s"],
  [3, -2, "l"],
  [-4, 1, "l"],
  [3, 2, "s"],
  [2, 3, "l"],
];

type FaceSet = {
  fl: string;
  fr: string;
  ft: string;
};

type BlockItem = {
  key: string;
  extra: boolean;
  delay: string;
  faces: FaceSet;
};

const cssVars = (vars: Record<string, string | number>): CSSProperties =>
  vars as unknown as CSSProperties;

type SlabItem = {
  key: string;
  floatDelay: string;
  faces: FaceSet;
};

function project(x: number, y: number, z: number): [number, number] {
  return [(x - y) * HALF_W, (x + y) * HALF_D - z * BLOCK_H];
}

function buildSculptureGeometry() {
  const seen: [number, number][] = [];

  const points = (corners: [number, number, number][]) =>
    corners
      .map(([x, y, z]) => {
        const p = project(x, y, z);
        seen.push(p);
        return `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
      })
      .join(" ");

  const box = (x: number, y: number, z: number, w: number, d: number, t: number): FaceSet => {
    const x1 = x + w;
    const y1 = y + d;
    const z1 = z + t;
    return {
      fl: points([
        [x, y1, z1],
        [x1, y1, z1],
        [x1, y1, z],
        [x, y1, z],
      ]),
      fr: points([
        [x1, y, z1],
        [x1, y1, z1],
        [x1, y1, z],
        [x1, y, z],
      ]),
      ft: points([
        [x, y, z1],
        [x1, y, z1],
        [x1, y1, z1],
        [x, y1, z1],
      ]),
    };
  };

  const rawBlocks: { gx: number; gy: number; z: number; k: number; extra: boolean; step: number }[] =
    [];
  for (const [gx, gy, base, extra] of COLUMNS) {
    const k = (gx - gy) / 2 + 2;
    for (let z = 0; z < base + extra; z += 1) {
      rawBlocks.push({ gx, gy, z, k, extra: z >= base, step: z - base });
    }
  }
  rawBlocks.sort((a, b) => a.gx + a.gy - (b.gx + b.gy) || a.z - b.z);

  const blocks: BlockItem[] = rawBlocks.map(({ gx, gy, z, k, extra, step }) => ({
    key: `${gx}-${gy}-${z}`,
    extra,
    delay: extra ? `${(k * 0.28 + step * 0.14).toFixed(2)}s` : `${260 + k * 90 + z * 70}ms`,
    faces: box(gx, gy, z, 1, 1, 1),
  }));

  const floorLines: { key: string; x1: string; y1: string; x2: string; y2: string }[] = [];
  for (let i = 0; i <= 5; i += 1) {
    const [ax, ay] = project(i, -0.5, 0);
    const [bx, by] = project(i, 5.5, 0);
    const [cx, cy] = project(-0.5, i, 0);
    const [dx, dy] = project(5.5, i, 0);
    floorLines.push(
      {
        key: `fx-${i}`,
        x1: ax.toFixed(1),
        y1: ay.toFixed(1),
        x2: bx.toFixed(1),
        y2: by.toFixed(1),
      },
      {
        key: `fy-${i}`,
        x1: cx.toFixed(1),
        y1: cy.toFixed(1),
        x2: dx.toFixed(1),
        y2: dy.toFixed(1),
      }
    );
  }

  const slabs: SlabItem[] = SLABS.map(([x, y, z, floatDelay], idx) => ({
    key: `slab-${idx}`,
    floatDelay,
    faces: box(x, y, z, 0.9, 0.9, 0.18),
  }));

  const [gx0, gy0] = project(2.5, 2.5, 0);
  const xs = seen.map(([x]) => x);
  const ys = seen.map(([, y]) => y);
  const pad = 24;
  const minX = Math.round(Math.min(...xs) - pad);
  const minY = Math.round(Math.min(...ys) - pad);
  const width = Math.round(Math.max(...xs) - Math.min(...xs) + pad * 2);
  const height = Math.round(Math.max(...ys) - Math.min(...ys) + pad * 2 + 30);

  return {
    blocks,
    floorLines,
    slabs,
    gx0: Number(gx0.toFixed(1)),
    gy0: Number(gy0.toFixed(1)),
    viewBox: `${minX} ${minY} ${width} ${height}`,
  };
}

/**
 * Isometric glass columns rising left to right.
 *
 * Blue blocks represent a firm's year-round team; teal blocks represent
 * seasonal capacity that cascades onto the top, holds, and lifts away.
 */
export default function HeroSculpture() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const geometry = useMemo(() => buildSculptureGeometry(), []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => {
            svg.classList.toggle("is-paused", !entry.isIntersecting);
          })
        : null;
    io?.observe(svg);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const heroBox = svg.closest("section");

    if (!heroBox || reduceMotion || !canHover) {
      return () => io?.disconnect();
    }

    const onMove = (e: PointerEvent) => {
      const r = heroBox.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      svg.style.setProperty("--ry", `${(nx * 6).toFixed(2)}deg`);
      svg.style.setProperty("--rx", `${(-ny * 4).toFixed(2)}deg`);
    };

    const onLeave = () => {
      svg.style.setProperty("--ry", "0deg");
      svg.style.setProperty("--rx", "0deg");
    };

    heroBox.addEventListener("pointermove", onMove);
    heroBox.addEventListener("pointerleave", onLeave);

    return () => {
      io?.disconnect();
      heroBox.removeEventListener("pointermove", onMove);
      heroBox.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      className="hero-visual-grid relative grid min-h-[340px] place-items-center self-stretch sm:min-h-[440px] lg:min-h-[540px]"
      aria-hidden="true"
    >
      {BG_TILES.map(([x, y, tone], index) => (
        <span
          key={`${x}-${y}-${index}`}
          className={`hero-bg-tile hero-bg-tile--${tone} pointer-events-none hidden sm:block`}
          style={cssVars({ "--x": x, "--y": y, "--k": index })}
        />
      ))}

      <svg
        ref={svgRef}
        className="hero-sculpture"
        viewBox={geometry.viewBox}
        focusable="false"
      >
        <defs>
          <linearGradient id="hs-bl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B4CDEE" />
            <stop offset="1" stopColor="#86A8D8" />
          </linearGradient>
          <linearGradient id="hs-br" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7497CB" />
            <stop offset="1" stopColor="#4C70A8" />
          </linearGradient>
          <linearGradient id="hs-tl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#98E4E2" />
            <stop offset="1" stopColor="#52C3C2" />
          </linearGradient>
          <linearGradient id="hs-tr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2EB2B3" />
            <stop offset="1" stopColor="#138A91" />
          </linearGradient>
          <radialGradient id="hs-glow">
            <stop offset="0" stopColor="#00A3A3" stopOpacity="0.22" />
            <stop offset="1" stopColor="#00A3A3" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hs-fade-g">
            <stop offset="0.35" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
          <mask id="hs-fade">
            <ellipse
              cx={geometry.gx0}
              cy={geometry.gy0}
              rx="190"
              ry="110"
              fill="url(#hs-fade-g)"
            />
          </mask>
        </defs>

        <ellipse
          cx={geometry.gx0}
          cy={geometry.gy0}
          rx="210"
          ry="120"
          fill="url(#hs-glow)"
        />

        <g className="floor" mask="url(#hs-fade)">
          {geometry.floorLines.map((line) => (
            <line
              key={line.key}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
            />
          ))}
        </g>

        {geometry.blocks.map((block) => (
          <g
            key={block.key}
            className={block.extra ? "cube cube--extra" : "cube cube--base"}
            style={cssVars(block.extra ? { "--s": block.delay } : { "--d": block.delay })}
          >
            <polygon className="fl" points={block.faces.fl} />
            <polygon className="fr" points={block.faces.fr} />
            <polygon className="ft" points={block.faces.ft} />
          </g>
        ))}

        {geometry.slabs.map((slab) => (
          <g
            key={slab.key}
            className="slab"
            style={cssVars({ "--f": slab.floatDelay })}
          >
            <polygon className="fl" points={slab.faces.fl} />
            <polygon className="fr" points={slab.faces.fr} />
            <polygon className="ft" points={slab.faces.ft} />
          </g>
        ))}
      </svg>
    </div>
  );
}
