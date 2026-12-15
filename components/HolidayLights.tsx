"use client";

const BULB_COLORS = [
  { fill: "#DC2626", glow: "rgba(220, 38, 38, 0.55)" },
  { fill: "#F59E0B", glow: "rgba(245, 158, 11, 0.55)" },
  { fill: "#10B981", glow: "rgba(16, 185, 129, 0.5)" },
  { fill: "#0284C7", glow: "rgba(2, 132, 199, 0.5)" },
] as const;

const LIGHTS = Array.from({ length: 32 }, (_, index) => ({
  id: index,
  x: 20 + index * 45,
  y: index % 2 === 0 ? 7.5 : 5,
  color: BULB_COLORS[index % BULB_COLORS.length],
  delay: `${(index % 4) * 0.55}s`,
}));

/**
 * Delicate twinkling holiday light strand along the bottom hairline of the header.
 */
export default function HolidayLights() {
  return (
    <div
      aria-hidden="true"
      className="holiday-lights pointer-events-none absolute inset-x-0 -bottom-[11px] z-10 h-[12px] overflow-hidden"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 12"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 1 Q 22.5 8 45 1 T 90 1 T 135 1 T 180 1 T 225 1 T 270 1 T 315 1 T 360 1 T 405 1 T 450 1 T 495 1 T 540 1 T 585 1 T 630 1 T 675 1 T 720 1 T 765 1 T 810 1 T 855 1 T 900 1 T 945 1 T 990 1 T 1035 1 T 1080 1 T 1125 1 T 1170 1 T 1215 1 T 1260 1 T 1305 1 T 1350 1 T 1395 1 T 1440 1"
          stroke="rgba(4, 27, 60, 0.18)"
          strokeWidth="1"
        />
        {LIGHTS.map((bulb) => (
          <g key={bulb.id}>
            <circle
              cx={bulb.x}
              cy={bulb.y}
              r="3.2"
              fill={bulb.color.glow}
              className="holiday-bulb"
              style={{ animationDelay: bulb.delay }}
            />
            <circle
              cx={bulb.x}
              cy={bulb.y}
              r="1.9"
              fill={bulb.color.fill}
              className="holiday-bulb"
              style={{ animationDelay: bulb.delay }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
