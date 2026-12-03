"use client";

import Script from "next/script";
import { useEffect } from "react";
import { site } from "@/lib/site";

/**
 * Google Analytics 4 for the public site.
 *
 * WHAT IT DOES
 *   - Loads gtag.js for the property in `site.gaMeasurementId`.
 *   - Page views, including App Router navigations, come from GA4's enhanced
 *     measurement ("page changes based on browser history events"), so nothing
 *     here sends page_view by hand.
 *   - Sends five lead actions (the list agreed in the enquiry tracking brief):
 *       form_sent        the contact form was accepted by /api/contact
 *                        (sent from ContactForm.tsx via `trackEvent`)
 *       book_call_click  a click to the booking page (Microsoft Bookings)
 *       email_click      a mailto: link
 *       phone_click      a tel: link
 *       whatsapp_click   a wa.me / WhatsApp link
 *     The four clicks are caught by one listener on the document, so every
 *     link on every page is covered without touching each component.
 *
 * WHAT IT NEVER SENDS
 *   Names, email addresses, phone numbers or message text. Only the action,
 *   the page it happened on (GA adds that itself) and, for clicks, where on
 *   the page the link sat (top bar, header, footer, page body, floating button).
 *
 * WHERE IT RUNS
 *   Only on the production hosts below. Vercel preview deployments and local
 *   `next dev` stay silent, so tests never pollute the numbers.
 *
 * CONSENT
 *   Google Consent Mode v2. Analytics storage is DENIED by default for
 *   visitors in the EEA, the UK and Switzerland, where cookie consent is
 *   required before analytics cookies; there GA sends cookieless pings only.
 *   Everywhere else (the site's market is the U.S. and Canada) analytics
 *   storage is granted. Advertising storage is denied for everyone: the site
 *   runs no ads. If a consent banner is added later, it should call
 *   gtag("consent", "update", { analytics_storage: "granted" }) on accept.
 */

const PRODUCTION_HOSTS = ["www.adasglobuspro.com", "adasglobuspro.com"];

// EEA (EU + Iceland, Liechtenstein, Norway), UK and Switzerland, as ISO 3166-1 alpha-2.
const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH",
];

const BOOKING_HOSTS = [
  "bookings.cloud.microsoft",
  "outlook.office365.com",
  "outlook.office.com",
  "calendly.com",
];

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

function isProductionHost() {
  return typeof window !== "undefined" && PRODUCTION_HOSTS.includes(window.location.hostname);
}

/** Send one GA4 event. Safe to call anywhere: does nothing off production or before gtag loads. */
export function trackEvent(name: string, params: Record<string, string | number> = {}) {
  if (!isProductionHost() || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/** Which of the four click actions a link is, if any. */
function classifyLink(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute("href") ?? "";
  if (href.startsWith("mailto:")) return "email_click";
  if (href.startsWith("tel:")) return "phone_click";
  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host === "wa.me" || host.endsWith("whatsapp.com")) return "whatsapp_click";
  if (BOOKING_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return "book_call_click";
  return null;
}

/** Where on the page the link sits, so reports can tell the header button from the footer link. */
function linkPlace(anchor: HTMLAnchorElement): string {
  const marked = anchor.closest("[data-ga-place]")?.getAttribute("data-ga-place");
  if (marked) return marked;
  if (anchor.closest("header")) return "header";
  if (anchor.closest("footer")) return "footer";
  if (anchor.closest("main")) return "page";
  return "floating";
}

export default function GoogleAnalytics() {
  const id = site.gaMeasurementId;

  useEffect(() => {
    if (!isProductionHost()) return;
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const name = classifyLink(anchor);
      if (name) trackEvent(name, { link_place: linkPlace(anchor) });
    }
    // Capture phase, so a click that navigates away is still recorded first.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!id) return null;

  const consentRegions = JSON.stringify(CONSENT_REQUIRED_REGIONS);
  const hosts = JSON.stringify(PRODUCTION_HOSTS);

  return (
    <>
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          (function () {
            if (${hosts}.indexOf(window.location.hostname) === -1) return;
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent', 'default', {
              ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
              analytics_storage: 'denied', region: ${consentRegions}
            });
            gtag('consent', 'default', {
              ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
              analytics_storage: 'granted'
            });
            gtag('js', new Date());
            gtag('config', '${id}');
            var s = document.createElement('script');
            s.async = true;
            s.src = 'https://www.googletagmanager.com/gtag/js?id=${id}';
            document.head.appendChild(s);
          })();
        `}
      </Script>
    </>
  );
}
