"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  phaseSpeed: number;
  opacity: number;
  crystal: boolean;
  rotation: number;
  rotSpeed: number;
};

function drawCrystal(ctx: CanvasRenderingContext2D, r: number) {
  const arms = 6;
  ctx.beginPath();
  for (let i = 0; i < arms; i += 1) {
    const angle = (i * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);

    const bx = cos * r * 0.62;
    const by = sin * r * 0.62;
    const branchLen = r * 0.32;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle + 0.65) * branchLen, by + Math.sin(angle + 0.65) * branchLen);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle - 0.65) * branchLen, by + Math.sin(angle - 0.65) * branchLen);
  }
  ctx.stroke();
}

/**
 * Full-viewport gentle Christmas snowfall overlay.
 *
 * Uses subtle icy-blue/teal contrast halos around white cores so flakes read
 * clearly across both the light hero canvas and the dark navy bands, while
 * remaining pointer-events-none and respecting prefers-reduced-motion.
 */
export default function ChristmasEffect() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let paused = document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const targetCount = () => (width < 640 ? 28 : width < 1024 ? 42 : 58);

    const makeFlake = (randomY: boolean): Flake => {
      const crystal = Math.random() < 0.34;
      const r = crystal ? 3.8 + Math.random() * 4.2 : 1.8 + Math.random() * 2.8;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r,
        vy: 0.45 + Math.random() * 0.95,
        vx: (Math.random() - 0.5) * 0.28,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.008 + Math.random() * 0.014,
        opacity: 0.45 + Math.random() * 0.4,
        crystal,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
      };
    };

    resize();
    const flakes: Flake[] = Array.from({ length: targetCount() }, () => makeFlake(true));

    const syncCount = () => {
      const want = targetCount();
      while (flakes.length < want) flakes.push(makeFlake(true));
      if (flakes.length > want) flakes.length = want;
    };

    const onResize = () => {
      resize();
      syncCount();
    };

    const onVisibility = () => {
      paused = document.hidden;
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (paused) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += f.phaseSpeed;
        f.x += f.vx + Math.sin(f.phase) * 0.38;
        f.y += f.vy;
        f.rotation += f.rotSpeed;

        if (f.y > height + 16) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x < -16) f.x = width + 14;
        if (f.x > width + 16) f.x = -14;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.globalAlpha = f.opacity;

        if (f.crystal) {
          ctx.rotate(f.rotation);
          ctx.lineCap = "round";
          ctx.lineWidth = 1.35;
          ctx.strokeStyle = "rgba(84, 146, 186, 0.58)";
          drawCrystal(ctx, f.r);
          ctx.lineWidth = 0.85;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
          drawCrystal(ctx, f.r);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, f.r + 0.7, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(84, 146, 186, 0.38)";
          ctx.fill();

          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.fill();
        }

        ctx.restore();
      }
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
