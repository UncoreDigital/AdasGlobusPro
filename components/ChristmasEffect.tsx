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

    const bx = cos * r * 0.58;
    const by = sin * r * 0.58;
    const branchLen = r * 0.36;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle + 0.65) * branchLen, by + Math.sin(angle + 0.65) * branchLen);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle - 0.65) * branchLen, by + Math.sin(angle - 0.65) * branchLen);
  }
  ctx.stroke();
}

/**
 * Full-viewport Christmas snowfall overlay (crystalline snowflakes only).
 *
 * Uses an icy-blue outer contrast stroke and bright white inner core so every
 * flake stays clearly visible against both light canvas sections and dark navy
 * bands, while remaining pointer-events-none and respecting reduced motion.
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

    const targetCount = () => (width < 640 ? 38 : width < 1024 ? 58 : 78);

    const makeFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -16 - Math.random() * 44,
      r: 4.8 + Math.random() * 5.8,
      vy: 0.55 + Math.random() * 0.95,
      vx: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.008 + Math.random() * 0.014,
      opacity: 0.72 + Math.random() * 0.25,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015,
    });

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
        f.x += f.vx + Math.sin(f.phase) * 0.42;
        f.y += f.vy;
        f.rotation += f.rotSpeed;

        if (f.y > height + 20) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x < -20) f.x = width + 16;
        if (f.x > width + 20) f.x = -16;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.globalAlpha = f.opacity;
        ctx.lineCap = "round";

        // Outer icy-blue contrast stroke so flakes read clearly on light backgrounds
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "rgba(42, 118, 168, 0.55)";
        drawCrystal(ctx, f.r);

        // Bright white inner core so flakes shine on dark navy backgrounds
        ctx.lineWidth = 1.15;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
        drawCrystal(ctx, f.r);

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
      className="pointer-events-none fixed inset-0 z-[55]"
    />
  );
}
