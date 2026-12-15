"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import Flag from "@/components/Flag";
import HolidayLights from "@/components/HolidayLights";
import { RegionDropdown, RegionTabs, useRegion } from "@/components/RegionSwitcher";
import Logo from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { EASE } from "@/lib/motion";
import {
  getRegion,
  localizePath,
  regions,
  stripRegionFromPath,
  type RegionCode,
} from "@/lib/regions";
import { features, navItems, phoneForRegion, site, type NavItem } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Sticky header with hover dropdowns and a mobile drawer.
 *
 * Dropdowns open on hover for pointer users and on click/keyboard for everyone
 * else — a hover-only menu is unreachable by keyboard, and a click-only menu
 * feels broken to mouse users on a site this navigation-heavy. Both paths drive
 * the same `open` state so they cannot disagree.
 *
 * Reads active region from `RegionProvider` so the switcher routes cleanly
 * between `/us/...` and `/ca/...` and every navigation link stays inside the
 * chosen country's URL prefix.
 */
export default function Header() {
  const pathname = usePathname();
  const basePath = stripRegionFromPath(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { region, routeRegion, setRegion, discovered, markDiscovered, detected } = useRegion();
  const switcher = features.regionSwitcher;
  const activePhone = phoneForRegion(routeRegion ?? region);

  /* Keep links inside `/us/...` or `/ca/...` whenever a country route is active. */
  const hrefFor = (href: string) => localizePath(href, routeRegion);

  /* With the switch off, the services menu stays on the U.S. list. */
  const linksFor = (item: NavItem) =>
    item.regional && switcher ? getRegion(region).services : item.dropdown;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Route change closes everything — otherwise the drawer survives navigation. */
  useEffect(() => {
    setDrawer(false);
    setOpenDropdown(null);
  }, [pathname]);

  /* The drawer is a full-screen overlay; the page behind it must not scroll. */
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenDropdown(null);
      setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /*
    Small grace period before a dropdown closes. Without it the menu vanishes
    while the pointer crosses the gap between the trigger and the panel.
  */
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenDropdown(null), 140);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const isActive = (item: NavItem) =>
    basePath === item.href || (item.href !== "/" && basePath.startsWith(item.href));

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-all duration-300",
          scrolled
            ? "border-border bg-white/95 shadow-soft backdrop-blur-md"
            : "border-border/60 bg-white"
        )}
      >
        <div className="container flex h-20 items-center justify-between gap-6 md:h-24">
          <Link href={hrefFor("/")} className="shrink-0" aria-label={`${site.name} home`}>
            <Logo size="md" festive priority />
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {navItems.map((item) => {
              const active = isActive(item);
              const open = openDropdown === item.name;
              const links = linksFor(item);

              if (!links) {
                return (
                  <Link
                    key={item.name}
                    href={hrefFor(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative whitespace-nowrap rounded-md px-2.5 py-2 text-[13.5px] font-semibold transition-colors xl:px-3 xl:text-[14px]",
                      active ? "text-brand" : "text-navy-deep hover:text-brand"
                    )}
                  >
                    {item.name}
                    {active && (
                      <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-accent to-accent-light" />
                    )}
                  </Link>
                );
              }

              return (
                <div
                  key={item.name}
                  className="relative"
                  onMouseEnter={() => {
                    cancelClose();
                    setOpenDropdown(item.name);
                  }}
                  onMouseLeave={scheduleClose}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="true"
                    onClick={() => setOpenDropdown(open ? null : item.name)}
                    className={cn(
                      "relative flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-[13.5px] font-semibold transition-colors xl:px-3 xl:text-[14px]",
                      active || open ? "text-brand" : "text-navy-deep hover:text-brand"
                    )}
                  >
                    {item.name}
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform duration-200", open && "rotate-180")}
                      aria-hidden="true"
                    />
                    {active && (
                      <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-accent to-accent-light" />
                    )}
                  </button>

                  <AnimatePresence>
                    {open && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.18, ease: EASE }}
                        onMouseEnter={cancelClose}
                        onMouseLeave={scheduleClose}
                        className="absolute left-1/2 top-full z-50 w-[26rem] -translate-x-1/2 pt-3"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-[7px] z-10 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-border bg-white"
                        />
                        <div className="relative overflow-hidden rounded-xl border border-border bg-white p-2 shadow-lift">
                          {item.regional && switcher && (
                            <RegionStrip region={region} onChange={setRegion} />
                          )}
                          {links.map((sub) => (
                            <Link
                              key={sub.href}
                              href={hrefFor(sub.href)}
                              className="group relative block rounded-lg px-3.5 py-2.5 transition-colors hover:bg-slate-50"
                            >
                              <span className="flex items-center justify-between gap-3">
                                <span className="text-[14px] font-semibold text-navy-deep transition-colors group-hover:text-brand">
                                  {sub.name}
                                </span>
                                <span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-5" />
                              </span>
                              {sub.blurb && (
                                <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-muted">
                                  {sub.blurb}
                                </span>
                              )}
                            </Link>
                          ))}
                          <Link
                            href={hrefFor(item.href)}
                            className="mt-1 block rounded-lg bg-slate-50 px-3.5 py-2.5 text-[13px] font-semibold text-brand transition-colors hover:bg-brand/5"
                          >
                            View all {item.name.toLowerCase()} →
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={activePhone.phoneHref}
              className="hidden items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[14px] font-semibold text-navy-deep transition-colors hover:text-brand 2xl:flex"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {activePhone.phone}
            </a>

            {/* Country switch. Full-size from lg; beside the menu button below
                that, compact, so a phone visitor can still see it without
                opening the drawer. */}
            {switcher === "tabs" && (
              <RegionTabs region={region} onChange={setRegion} className="mr-1 inline-flex" />
            )}
            {switcher === "dropdown" && (
              <>
                <RegionDropdown
                  region={region}
                  onChange={setRegion}
                  discovered={discovered}
                  onDiscovered={markDiscovered}
                  detected={detected}
                  className="mr-1 hidden lg:block"
                />
                <RegionDropdown
                  region={region}
                  onChange={setRegion}
                  discovered={discovered}
                  onDiscovered={markDiscovered}
                  detected={detected}
                  compact
                  className="lg:hidden"
                />
              </>
            )}

            <Button
              href={hrefFor("/contact")}
              size="md"
              variant="outline"
              className="hidden rounded-full border-teal/80 px-5 text-teal-deep hover:border-teal hover:bg-teal hover:text-white sm:inline-flex"
            >
              Talk to Us
            </Button>
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className="rounded-md p-2 text-navy-deep lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
        <HolidayLights />
      </header>

      <MobileDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        basePath={basePath}
        hrefFor={hrefFor}
        region={region}
        onRegionChange={setRegion}
        linksFor={linksFor}
        phone={activePhone}
      />
    </>
  );
}

/**
 * Top of the services dropdown: which country's list this is, and a one-click
 * way to the other. The second place a visitor can discover the switch, and
 * the one they reach at the exact moment the answer matters to them.
 */
function RegionStrip({
  region,
  onChange,
}: {
  region: RegionCode;
  onChange: (code: RegionCode) => void;
}) {
  const current = getRegion(region);
  const others = regions.filter((r) => r.code !== region);

  return (
    <div className="mb-1 flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5">
      <span className="flex items-center gap-2 text-[12.5px] font-semibold text-navy-deep">
        <Flag code={current.iso} />
        {current.tagline}
      </span>
      <span className="flex items-center gap-1.5">
        {others.map((other) => (
          <button
            key={other.code}
            type="button"
            onClick={() => onChange(other.code)}
            className="flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-[12px] font-semibold text-brand transition-colors hover:border-accent hover:text-brand-dark"
          >
            <Flag code={other.iso} className="h-3" />
            {other.short}
          </button>
        ))}
      </span>
    </div>
  );
}

function MobileDrawer({
  open,
  onClose,
  basePath,
  hrefFor,
  region,
  onRegionChange,
  linksFor,
  phone,
}: {
  open: boolean;
  onClose: () => void;
  basePath: string;
  hrefFor: (href: string) => string;
  region: RegionCode;
  onRegionChange: (code: RegionCode) => void;
  linksFor: (item: NavItem) => NavItem["dropdown"];
  phone: { phone: string; phoneHref: string };
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-navy-deep/60 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EASE }}
            className="fixed inset-y-0 right-0 z-[70] flex w-[min(22rem,88vw)] flex-col bg-white lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-border px-5">
              <Logo size="sm" festive />
              <button type="button" onClick={onClose} className="rounded-md p-2 text-navy-deep" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>

            {features.regionSwitcher && (
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  Country
                </span>
                <RegionTabs region={region} onChange={onRegionChange} />
              </div>
            )}

            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
              {navItems.map((item) => {
                const active =
                  basePath === item.href || (item.href !== "/" && basePath.startsWith(item.href));
                const links = linksFor(item);
                if (!links) {
                  return (
                    <Link
                      key={item.name}
                      href={hrefFor(item.href)}
                      className={cn(
                        "block rounded-lg px-3.5 py-3 text-[15px] font-semibold transition-colors",
                        active ? "bg-brand/5 text-brand" : "text-navy-deep hover:bg-slate-50"
                      )}
                    >
                      {item.name}
                    </Link>
                  );
                }

                const isOpen = expanded === item.name;
                return (
                  <div key={item.name}>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : item.name)}
                      aria-expanded={isOpen}
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-[15px] font-semibold transition-colors",
                        active ? "text-brand" : "text-navy-deep hover:bg-slate-50"
                      )}
                    >
                      {item.name}
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="ml-4 space-y-0.5 border-l-2 border-accent/40 pb-2 pl-3">
                            <Link
                              href={hrefFor(item.href)}
                              className="block rounded-md px-3 py-2 text-[13.5px] font-semibold text-brand"
                            >
                              All {item.name.toLowerCase()}
                            </Link>
                            {links.map((sub) => (
                              <Link
                                key={sub.href}
                                href={hrefFor(sub.href)}
                                className="block rounded-md px-3 py-2 text-[13.5px] text-ink-muted transition-colors hover:bg-slate-50 hover:text-navy-deep"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            <div className="shrink-0 space-y-3 border-t border-border p-5">
              <Button href={hrefFor("/contact")} size="lg" className="w-full">
                Talk to Us
              </Button>
              <a
                href={phone.phoneHref}
                className="flex items-center justify-center gap-2 text-[14px] font-semibold text-navy-deep"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {phone.phone}
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
