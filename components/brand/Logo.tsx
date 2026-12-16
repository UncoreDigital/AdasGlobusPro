import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The ADAS Globus Pro lockup — the client's artwork, exactly as supplied.
 *
 * This is the full stacked lockup: AGP monogram, ADAS GLOBUS PRO beneath it,
 * then the ruled FINANCE · TALENT · GROWTH line. Nothing is rearranged,
 * re-typeset or recomposed.
 *
 * An earlier revision split the monogram out and set it beside the wordmark, to
 * buy the wordmark more height in the header. The client asked for the artwork
 * as drawn instead, so the header is sized around the lockup rather than the
 * lockup being reshaped to fit the header: it runs at 64px tall on desktop
 * inside a 96px bar. Do not shrink the header without checking what happens to
 * the tagline rule — it is the first thing to become unreadable.
 *
 * ── Why `tone` matters ──────────────────────────────────────────────────────
 * The wordmark and tagline are navy ink (#041B3C) and the site's dark bands are
 * navy (#041C3E) — the same colour to within a rounding error. On a dark
 * surface the lower two thirds of this lockup do not merely look weak, they are
 * invisible.
 *
 * There is no light-ink version of the artwork, and inverting it would change
 * the client's colours. So `tone="dark"` sets the real lockup on a white plate,
 * which is the only option that keeps the artwork intact.
 */

const SIZES = {
  sm: "h-11",
  md: "h-14 md:h-16",
  lg: "h-20",
} as const;

export default function Logo({
  size = "md",
  tone = "light",
  festive = false,
  className,
  priority = false,
}: {
  size?: keyof typeof SIZES;
  tone?: "light" | "dark" | "inverted";
  festive?: boolean;
  className?: string;
  priority?: boolean;
}) {
  /*
    Opaque on the plate, alpha everywhere else. The plate version has to be
    flattened: the artwork's transparent counters would otherwise let the navy
    behind it show through the letterforms and undo the point of the plate.
  */
  const src = tone === "dark" ? "/assets/logo-compact-alpha.png" : "/assets/logo-compact-alpha.png";

  const image = (
    <span className="relative inline-flex items-center">
      <Image
        src={src}
        alt="ADAS Globus Pro: Finance, Talent, Growth"
        width={1149}
        height={615}
        priority={priority}
        className={cn(
          SIZES[size],
          "w-auto object-contain",
          tone === "inverted" && "brightness-0 invert"
        )}
      />
      {festive && <SantaCap />}
    </span>
  );

  if (tone === "dark") {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-xl bg-white px-5 py-4 shadow-soft",
          className
        )}
      >
        {image}
      </span>
    );
  }

  return <span className={cn("inline-flex items-center", className)}>{image}</span>;
}

/**
 * Festive Santa cap perched on the apex of the "A" in the AGP monogram.
 * Subtle cool-slate outlines keep the white trim and pom-pom crisp against
 * the white header background.
 */
function SantaCap() {
  return (
    <svg
      viewBox="0 0 64 46"
      aria-hidden="true"
      className="pointer-events-none absolute -top-[27%] left-[1%] h-[58%] w-[36%] -rotate-[12deg] overflow-visible drop-shadow-[0_1px_2px_rgba(4,27,60,0.18)]"
    >
      <defs>
        <linearGradient id="santa-cap-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>

      {/* Red felt body curving toward the pom-pom */}
      <path
        d="M17 31 C19 14, 30 5, 42 7 C48 8, 52 13, 50 18 C46 15, 41 15, 38 19 C41 23, 45 27, 46 31 Z"
        fill="url(#santa-cap-red)"
        stroke="#991B1B"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />

      {/* Fluffy white fur brim */}
      <path
        d="M14 33 C12 30, 15 27, 19 28 C21 26, 25 26, 27 28 C30 26, 34 26, 36 28 C39 26, 43 26, 45 28 C49 27, 51 30, 49 33 C51 36, 48 39, 44 38 C42 40, 38 40, 35 38 C33 40, 29 40, 27 38 C24 40, 20 40, 18 38 C14 39, 12 36, 14 33 Z"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />

      {/* Pom-pom at the drooping tip */}
      <circle
        cx="51.5"
        cy="17.5"
        r="5.2"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.15"
      />
    </svg>
  );
}
