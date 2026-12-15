"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  size: number;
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
 * Pre-renders a crisp snowflake crystal onto an offscreen canvas once so the
 * animation loop only stamps bitmaps via drawImage() instead of rebuilding
 * thousands of vector stroke paths every frame.
 */
function createSnowSprite(dpr: number) {
  const logicalSize = 32;
  const sprite = document.createElement("canvas");
  sprite.width = logicalSize * dpr;
  sprite.height = logicalSize * dpr;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sctx.translate(logicalSize / 2, logicalSize / 2);
  sctx.lineCap = "round";

  const radius = 12;
  sctx.lineWidth = 2.4;
  sctx.strokeStyle = "rgba(42, 118, 168, 0.56)";
  drawCrystal(sctx, radius);

  sctx.lineWidth = 1.25;
  sctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
  drawCrystal(sctx, radius);

  return sprite;
}

/**
 * Full-viewport Christmas snowfall overlay (crystalline snowflakes only).
 *
 * Pre-rendered sprite stamping keeps animation smooth at 60–120fps alongside
 * momentum scrolling while remaining pointer-events-none.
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
    let sprite = createSnowSprite(dpr);
    let rafId = 0;
    let paused = document.hidden;
    let lastTime = performance.now();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextDpr !== dpr) {
        dpr = nextDpr;
        sprite = createSnowSprite(dpr);
      }
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const targetCount = () => (width < 640 ? 34 : width < 1024 ? 52 : 70);

    const makeFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 44,
      size: 13 + Math.random() * 14,
      vy: 34 + Math.random() * 54, // px per second (frame-rate independent)
      vx: (Math.random() - 0.5) * 18,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.5 + Math.random() * 0.85,
      opacity: 0.72 + Math.random() * 0.25,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.85,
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
      if (!paused) lastTime = performance.now();
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (paused) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += f.phaseSpeed * dt;
        f.x += (f.vx + Math.sin(f.phase) * 24) * dt;
        f.y += f.vy * dt;
        f.rotation += f.rotSpeed * dt;

        if (f.y > height + 24) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x < -24) f.x = width + 20;
        if (f.x > width + 24) f.x = -20;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.globalAlpha = f.opacity;
        const half = f.size / 2;
        ctx.drawImage(sprite, -half, -half, f.size, f.size);
        ctx.restore();
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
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
