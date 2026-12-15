"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Momentum scrolling and smooth anchor navigation for the marketing tree.
 *
 * Deliberately not mounted on /admin: an admin editing a long post wants the
 * scroll position to go exactly where the OS put it, and momentum on a form
 * screen reads as lag rather than polish.
 *
 * Disabled outright under prefers-reduced-motion — hijacking the scroll is the
 * single most disorienting thing on this page for anyone who has asked the
 * system for less movement.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      /*
        Touch devices are left on native scrolling. Lenis on mobile fights the
        browser's own overscroll and address-bar behaviour, and the result is
        worse than the native feel it replaces.
      */
      syncTouch: false,
    });

    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      e.preventDefault();
      lenis.scrollTo(target, { offset: -96, duration: 1.1 });
    };

    document.addEventListener("click", onAnchorClick);

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}
