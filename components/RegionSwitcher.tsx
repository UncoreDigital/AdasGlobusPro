"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, X } from "lucide-react";
import Flag from "@/components/Flag";
import { EASE } from "@/lib/motion";
import {
  defaultRegion,
  extractRegionFromPath,
  getRegion,
  isRegionCode,
  localizePath,
  regionForCountry,
  regionForTimeZone,
  regions,
  stripRegionFromPath,
  type RegionCode,
} from "@/lib/regions";
import { cn } from "@/lib/utils";

/**
 * The U.S. / Canada switch at the top right of the header and shared region
 * context for the public marketing site.
 *
 * Two looks, both from the 17 October call: a dropdown (the default, because
 * it takes a third country without a redesign) and side-by-side tabs (what the
 * client asked about). `features.regionSwitcher` in lib/site.ts picks one.
 *
 * Switching countries now routes to `/us/...` or `/ca/...` (preserving the
 * current subpath and query string) so the URL, page copy, tax forms, software
 * stack, contact form, and hreflang/canonical SEO all stay in sync.
 *
 * Storage is a convenience only. Every read is guarded, and with storage
 * blocked the site still detects the country and routes via URL, it just
 * cannot remember a choice across visits.
 */

const REGION_KEY = "agp-region";
const INTRO_KEY = "agp-region-intro";
const HINT_KEY = "agp-region-hint";
/* This session's location lookup, so it runs once per visit rather than on
   every full page load. "none" means "not one of ours: use the default". */
const DETECTED_KEY = "agp-region-detected";
/* Carries the auto-detected state across the initial `/` -> `/ca` redirect so
   the one-time callout can still tell Canadian visitors why they landed on /ca. */
const DETECTED_BANNER_KEY = "agp-region-detected-banner";

function read(storage: () => Storage, key: string) {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: string) {
  try {
    storage().setItem(key, value);
  } catch {
    /* Private mode or blocked storage: the choice just is not remembered. */
  }
}

function remove(storage: () => Storage, key: string) {
  try {
    storage().removeItem(key);
  } catch {
    /* Ignore storage access errors. */
  }
}

const local = () => window.localStorage;
const session = () => window.sessionStorage;

/**
 * Which of our countries the visitor is in, or null for "use the default".
 *
 * Asks /api/region, which reports the country Vercel has already resolved from
 * the connection. A known country decides it outright, so a visitor in India
 * gets the default rather than a time-zone guess. Only when the country is
 * unknown (local development, another host, or the request failing) does the
 * browser's time zone decide instead.
 */
async function detectRegion(): Promise<RegionCode | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("/api/region", { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    if (res.ok) {
      const { country } = (await res.json()) as { country: string | null };
      if (country) return regionForCountry(country);
    }
  } catch {
    /* Unknown, so fall through to the time zone. */
  }
  try {
    return regionForTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return null;
  }
}

type RegionContextValue = {
  /** Effective region: URL prefix first, else detected/default region. */
  region: RegionCode;
  /** Explicit `/us` or `/ca` prefix in the current URL, or null on unprefixed routes. */
  routeRegion: RegionCode | null;
  /** Switch region, persist preference, and navigate to `/us/...` or `/ca/...`. */
  setRegion: (code: RegionCode, options?: { scroll?: boolean }) => void;
  /** Whether the visitor has discovered/used the switcher yet. */
  discovered: boolean;
  markDiscovered: () => void;
  /** True when the current country came from location auto-detection. */
  detected: boolean;
};

const RegionContext = createContext<RegionContextValue | null>(null);

export function RegionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const routeRegion = extractRegionFromPath(pathname);

  const [clientRegion, setClientRegion] = useState<RegionCode>(routeRegion ?? defaultRegion);
  const [discovered, setDiscovered] = useState(true);
  const [detected, setDetected] = useState(false);
  /* Set the moment the visitor picks a country, so a lookup that resolves
     after their click cannot overrule it. */
  const chosen = useRef(false);

  useEffect(() => {
    setDiscovered(read(local, INTRO_KEY) === "done");

    const saved = read(local, REGION_KEY);
    if (routeRegion) {
      setClientRegion(routeRegion);
      const banner = read(session, DETECTED_BANNER_KEY);
      setDetected(!isRegionCode(saved) && banner === routeRegion);
      return;
    }

    const search = typeof window !== "undefined" ? window.location.search : "";
    const basePath = stripRegionFromPath(pathname);

    if (isRegionCode(saved)) {
      setClientRegion(saved);
      setDetected(false);
      router.replace(`${localizePath(basePath, saved)}${search}`);
      return;
    }

    const routeToDetected = (code: RegionCode | null) => {
      if (chosen.current || code !== "ca") return;
      write(session, DETECTED_BANNER_KEY, code);
      setClientRegion(code);
      setDetected(true);
      router.replace(`${localizePath(basePath, code)}${search}`);
    };

    const cached = read(session, DETECTED_KEY);
    if (cached !== null) {
      routeToDetected(isRegionCode(cached) ? cached : null);
      return;
    }

    let live = true;
    detectRegion().then((code) => {
      write(session, DETECTED_KEY, code ?? "none");
      if (live) routeToDetected(code);
    });
    return () => {
      live = false;
    };
  }, [pathname, routeRegion, router]);

  const markDiscovered = useCallback(() => {
    setDiscovered(true);
    write(local, INTRO_KEY, "done");
  }, []);

  const setRegion = useCallback(
    (code: RegionCode, options?: { scroll?: boolean }) => {
      chosen.current = true;
      setClientRegion(code);
      setDetected(false);
      write(local, REGION_KEY, code);
      remove(session, DETECTED_BANNER_KEY);
      markDiscovered();

      const search = typeof window !== "undefined" ? window.location.search : "";
      const target = `${localizePath(stripRegionFromPath(pathname), code)}${search}`;
      const current = `${pathname}${search}`;
      if (target !== current) {
        router.push(target, { scroll: options?.scroll ?? true });
      }
    },
    [markDiscovered, pathname, router]
  );

  const effectiveRegion = routeRegion ?? clientRegion;

  const value = useMemo<RegionContextValue>(
    () => ({
      region: effectiveRegion,
      routeRegion,
      setRegion,
      discovered,
      markDiscovered,
      detected,
    }),
    [effectiveRegion, routeRegion, setRegion, discovered, markDiscovered, detected]
  );

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

/**
 * The visitor's country, plus whether they have discovered the switch yet.
 * Reads from the shared `RegionProvider` so header, topbar, page sections and
 * footer stay synchronized across routes.
 */
export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext);
  const pathname = usePathname();
  const router = useRouter();
  const routeRegion = extractRegionFromPath(pathname);

  if (ctx) return ctx;

  return {
    region: routeRegion ?? defaultRegion,
    routeRegion,
    setRegion: (code: RegionCode) => {
      write(local, REGION_KEY, code);
      write(local, INTRO_KEY, "done");
      const search = typeof window !== "undefined" ? window.location.search : "";
      router.push(`${localizePath(stripRegionFromPath(pathname), code)}${search}`);
    },
    discovered: true,
    markDiscovered: () => write(local, INTRO_KEY, "done"),
    detected: false,
  };
}

type SwitcherProps = {
  region: RegionCode;
  onChange: (code: RegionCode) => void;
  /** False until the visitor has used the switch at least once. */
  discovered?: boolean;
  onDiscovered?: () => void;
  className?: string;
};

/* ---------------------------------------------------------------------------
   Dropdown
   --------------------------------------------------------------------------- */

type DropdownProps = SwitcherProps & {
  /** Flag and chevron only, for the narrow header beside the menu button. */
  compact?: boolean;
  /** Show the one-time callout. */
  hint?: boolean;
  /** The country was set from the visitor's location; the callout says so. */
  detected?: boolean;
};

export function RegionDropdown({
  region,
  onChange,
  discovered = true,
  onDiscovered,
  compact = false,
  hint = true,
  detected = false,
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [callout, setCallout] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const current = getRegion(region);

  /* The callout: once per session, a beat after load, gone on its own. */
  useEffect(() => {
    if (!hint || discovered || read(session, HINT_KEY)) return;
    const show = setTimeout(() => {
      setCallout(true);
      write(session, HINT_KEY, "shown");
    }, 1200);
    const hide = setTimeout(() => setCallout(false), 1200 + 9000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [hint, discovered]);

  useEffect(() => {
    if (discovered) setCallout(false);
  }, [discovered]);

  /* Outside click and Escape close the menu. */
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* Focus the current country when the menu opens, so arrows start there. */
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
  }, [open]);

  const toggle = () => {
    setOpen((value) => !value);
    setCallout(false);
    onDiscovered?.();
  };

  const choose = (code: RegionCode) => {
    onChange(code);
    setOpen(false);
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? []
    );
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {/* Pulse, until the switch has been used once. */}
      {!discovered && (
        <span
          className="pointer-events-none absolute inset-0 animate-pulse-ring rounded-full border-2 border-accent motion-reduce:hidden"
          aria-hidden="true"
        />
      )}

      {/* Gradient rim. The one element in the header drawn in the accent
          family besides the CTA, which is what makes it findable. */}
      <span
        className="relative block rounded-full p-[1.5px] shadow-soft transition-shadow hover:shadow-accent"
        style={{ backgroundImage: "var(--gradient-accent-x)" }}
      >
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={`Country: ${current.name}. Change country`}
          className={cn(
            "flex h-9 items-center gap-2 rounded-full bg-white text-[13px] font-bold text-navy-deep transition-colors hover:bg-slate-50",
            compact ? "px-2.5" : "pl-3 pr-2.5"
          )}
        >
          <Flag code={current.iso} />
          {!compact && <span>{current.short}</span>}
          <ChevronDown
            className={cn("h-3.5 w-3.5 text-brand transition-transform duration-200", open && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      </span>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="absolute right-0 top-full z-50 w-72 pt-3"
          >
            <div className="rounded-xl border border-border bg-white p-2 shadow-lift">
              <p className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                Choose your country
              </p>
              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                aria-label="Country"
                onKeyDown={onListKey}
              >
                {regions.map((option) => {
                  const active = option.code === region;
                  return (
                    <li key={option.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => choose(option.code)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
                          active ? "bg-brand/5" : "hover:bg-slate-50"
                        )}
                      >
                        <Flag code={option.iso} className="h-5" />
                        <span className="flex-1">
                          <span className="block text-[14px] font-semibold text-navy-deep">
                            {option.name}
                          </span>
                          <span className="block text-[12.5px] text-ink-muted">{option.tagline}</span>
                        </span>
                        {active && <Check className="h-4 w-4 text-accent-dark" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* One-time callout. */}
      <AnimatePresence>
        {callout && !open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.3, ease: EASE }}
            role="status"
            className="absolute right-0 top-full z-50 w-64 pt-3"
          >
            <div className="relative rounded-xl bg-navy-deep p-4 pr-9 text-white shadow-lift">
              <span
                className="absolute -top-1.5 right-6 h-3 w-3 rotate-45 bg-navy-deep"
                aria-hidden="true"
              />
              {/* A visitor placed in Canada is told so, and how to undo it;
                  everyone else is told Canada exists. */}
              <p className="flex items-center gap-2 text-[13.5px] font-bold">
                <Flag code={detected ? current.iso : "CA"} className="shadow-none" />
                {detected ? `Showing services for ${current.name}` : "Now serving Canada too"}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/70">
                {detected
                  ? `Matched to your location. Not in ${current.name}? Change your country here.`
                  : "Choose your country here to see the services for your firm."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCallout(false);
                  onDiscovered?.();
                }}
                className="absolute right-2 top-2 rounded-md p-1.5 text-white/60 transition-colors hover:text-white"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Tabs: the side-by-side alternative the client asked about
   --------------------------------------------------------------------------- */

function ActiveFlagBackdrop({ code }: { code: RegionCode }) {
  const gradId = useId();

  if (code === "us") {
    return (
      <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
        {/* Subtle U.S. flag motif behind a deep navy-to-crimson legibility scrim */}
        <svg
          viewBox="0 0 120 40"
          preserveAspectRatio="none"
          className="h-full w-full opacity-95"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0A3161" stopOpacity="0.92" />
              <stop offset="44%" stopColor="#0A3161" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#9E1B3B" stopOpacity="0.86" />
            </linearGradient>
          </defs>
          <rect width="120" height="40" fill="#FFFFFF" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} y={i * 6.15} width="120" height="3.1" fill="#B31942" />
          ))}
          <rect width="50" height="24" fill="#0A3161" />
          <g fill="#FFFFFF" opacity="0.55">
            <circle cx="9" cy="6" r="1.2" />
            <circle cx="19" cy="6" r="1.2" />
            <circle cx="29" cy="6" r="1.2" />
            <circle cx="39" cy="6" r="1.2" />
            <circle cx="14" cy="12" r="1.2" />
            <circle cx="24" cy="12" r="1.2" />
            <circle cx="34" cy="12" r="1.2" />
            <circle cx="9" cy="18" r="1.2" />
            <circle cx="19" cy="18" r="1.2" />
            <circle cx="29" cy="18" r="1.2" />
            <circle cx="39" cy="18" r="1.2" />
          </g>
          <rect width="120" height="40" fill={`url(#${gradId})`} />
        </svg>
        <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/25" />
      </span>
    );
  }

  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
      {/* Canadian flag bars and subtle maple leaf silhouette with rich crimson scrim */}
      <svg
        viewBox="0 0 120 40"
        preserveAspectRatio="none"
        className="h-full w-full opacity-95"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B91C1C" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#DC2626" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#B91C1C" stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <rect width="120" height="40" fill="#FFFFFF" />
        <rect width="30" height="40" fill="#D52B1E" />
        <rect x="90" width="30" height="40" fill="#D52B1E" />
        <path
          d="M60 7l2.5 5.3 5.1-1.3-2 5.4 3.4 1.3-1.4 3.5 3.6 1-1.1 2.2-7.1-.7.7 7.3h-7.4l.7-7.3-7.1.7-1.1-2.2 3.6-1-1.4-3.5 3.4-1.3-2-5.4 5.1 1.3z"
          fill="#D52B1E"
          opacity="0.5"
        />
        <rect width="120" height="40" fill={`url(#${gradId})`} />
      </svg>
      <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/25" />
    </span>
  );
}

export function RegionTabs({ region, onChange, className }: SwitcherProps) {
  const groupId = useId();

  return (
    <div
      role="radiogroup"
      aria-label="Country"
      className={cn(
        "inline-flex rounded-full bg-slate-100 p-1 ring-1 ring-inset ring-slate-200 shadow-inner",
        className
      )}
    >
      {regions.map((option) => {
        const active = option.code === region;
        return (
          <button
            key={option.code}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.code)}
            className={cn(
              "relative flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold transition-colors sm:gap-2 sm:px-3.5 sm:text-[13px]",
              active
                ? "text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]"
                : "text-ink-muted hover:text-navy-deep"
            )}
          >
            {active && (
              <motion.span
                layoutId={`region-tab-${groupId}`}
                transition={{ duration: 0.28, ease: EASE }}
                className="absolute inset-0 rounded-full shadow-soft"
                aria-hidden="true"
              >
                <ActiveFlagBackdrop code={option.code} />
              </motion.span>
            )}
            <Flag
              code={option.iso}
              className={cn("relative", active && "ring-1 ring-white/40 shadow-none")}
            />
            <span className="relative">{option.short}</span>
          </button>
        );
      })}
    </div>
  );
}
