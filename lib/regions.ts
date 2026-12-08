/**
 * The countries the site serves, how URLs map to them, and what changes when
 * a visitor switches.
 *
 * Added on the 17 October 2026 call. The firm now runs U.S. and Canadian
 * practices, and the client asked for a country switch at the top right of the
 * header.
 *
 * Built as a list rather than a U.S./Canada pair on purpose. The client
 * mentioned the UK, Europe and Australia as possible next markets, which is
 * why the switch is a dropdown rather than two tabs (see `features.regionSwitcher`
 * in lib/site.ts). Adding a country is a new entry here and a flag in
 * components/Flag.tsx; nothing in the header changes.
 *
 * Country-specific routing:
 *   /us/...   United States practice (en-US)
 *   /ca/...   Canadian practice (en-CA)
 *   /...      Unprefixed North American entry (x-default); auto-routes when a
 *             saved choice exists or a Canadian location is detected.
 */

export type RegionCode = "us" | "ca";

/** ISO 3166 codes for the countries above. components/Flag.tsx draws each. */
export type CountryIso = "US" | "CA";

export type RegionLink = { name: string; href: string; blurb?: string };

export type Region = {
  code: RegionCode;
  /** ISO code, for the flag and CountryCode chips. */
  iso: CountryIso;
  /** Full name, for the menu. */
  name: string;
  /** Short form for the switch button itself. */
  short: string;
  /** One line under the name in the menu. */
  tagline: string;
  /** BCP 47 hreflang tag. */
  hreflang: string;
  /** Schema.org country name. */
  countryName: string;
  /** Primary North American office city label for this market. */
  officeCity: string;
  /** TopBar banner label for this market. */
  topBarLabel: string;
  /** The "Our Expertise" dropdown for this country. */
  services: RegionLink[];
};

export const regionCodes: readonly RegionCode[] = ["us", "ca"] as const;

export const regions: Region[] = [
  {
    code: "us",
    iso: "US",
    name: "United States",
    short: "U.S.",
    tagline: "Services for U.S. firms",
    hreflang: "en-US",
    countryName: "United States",
    officeCity: "Sheridan, Wyoming",
    topBarLabel: "Serving CPA Firms Across the U.S.",
    services: [
      {
        name: "Dynamic Solutions Suite",
        href: "/services/dynamic-solutions-suite",
        blurb: "Accounting, U.S. tax, SALT compliance and audit under one framework",
      },
      {
        name: "Elite Accounting Solutions",
        href: "/services/elite-accounting-solutions",
        blurb: "US GAAP audit-ready books, reconciliations and month-end close",
      },
      {
        name: "Spectrum of Taxes",
        href: "/services/spectrum-of-taxes",
        blurb: "1040 through 990, SALT and international information returns",
      },
      {
        name: "Audit Excellence",
        href: "/services/audit-excellence",
        blurb: "Working papers, substantive testing, SOX and SOC support",
      },
      {
        name: "Dedicated Offshore Professionals",
        href: "/services/dedicated-offshore-professionals",
        blurb: "Trained accountants as an extension of your team, not a recruitment fee",
      },
    ],
  },
  {
    code: "ca",
    iso: "CA",
    name: "Canada",
    short: "Canada",
    tagline: "Services for Canadian firms",
    hreflang: "en-CA",
    countryName: "Canada",
    officeCity: "Edmonton, Alberta",
    topBarLabel: "Serving CPA Firms Across Canada",
    services: [
      {
        name: "Dynamic Solutions Suite",
        href: "/services/dynamic-solutions-suite",
        blurb: "Accounting, CRA tax, GST/HST compliance and assurance under one framework",
      },
      {
        name: "Elite Accounting Solutions",
        href: "/services/elite-accounting-solutions",
        blurb: "ASPE & IFRS audit-ready books, reconciliations and month-end close",
      },
      {
        name: "Spectrum of Taxes",
        href: "/services/spectrum-of-taxes",
        blurb: "T1, T2, T3, T5013 and GST/HST returns prepared to CRA requirements",
      },
      {
        name: "Audit Excellence",
        href: "/services/audit-excellence",
        blurb: "Working papers, testing and control documentation to Canadian assurance standards",
      },
      {
        name: "Dedicated Offshore Professionals",
        href: "/services/dedicated-offshore-professionals",
        blurb: "Trained accountants as an extension of your team, not a recruitment fee",
      },
    ],
  },
];

export const defaultRegion: RegionCode = "us";

export function getRegion(code?: RegionCode | null): Region {
  return regions.find((r) => r.code === code) ?? regions[0];
}

export function isRegionCode(value: unknown): value is RegionCode {
  return typeof value === "string" && regions.some((r) => r.code === value);
}

/** Extract `/us` or `/ca` prefix from a pathname, or null for unprefixed paths. */
export function extractRegionFromPath(pathname: string | null | undefined): RegionCode | null {
  if (!pathname) return null;
  const match = pathname.match(/^\/(us|ca)(?:\/|$)/i);
  if (!match) return null;
  const code = match[1].toLowerCase();
  return isRegionCode(code) ? code : null;
}

/** Strip `/us` or `/ca` prefix from a pathname, returning `"/"` for the root. */
export function stripRegionFromPath(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  const stripped = pathname.replace(/^\/(us|ca)(?=\/|$)/i, "");
  return stripped === "" ? "/" : stripped;
}

/**
 * Prefix an internal marketing href with `/us` or `/ca` when a region is active.
 * External URLs, mailto/tel links, anchors, /admin, /api, and already-prefixed
 * routes are returned unchanged.
 */
export function localizePath(href: string, region?: RegionCode | null): string {
  if (!region || !href) return href;
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#") ||
    href.startsWith("/admin") ||
    href.startsWith("/api")
  ) {
    return href;
  }

  const normalized = href.startsWith("/") ? href : `/${href}`;
  if (/^\/(us|ca)(?:\/|\?|#|$)/i.test(normalized)) {
    return normalized;
  }
  if (normalized === "/") return `/${region}`;
  if (normalized.startsWith("/?")) return `/${region}${normalized.slice(1)}`;
  if (normalized.startsWith("/#")) return `/${region}${normalized.slice(1)}`;
  return `/${region}${normalized}`;
}

/** Build Next.js Metadata `alternates` with canonical and hreflang tags. */
export function regionAlternates(path: string, region?: RegionCode | null) {
  const cleanPath = stripRegionFromPath(path.startsWith("/") ? path : `/${path}`);
  const suffix = cleanPath === "/" ? "" : cleanPath;
  return {
    canonical: region ? `/${region}${suffix}` : cleanPath,
    languages: {
      "en-US": `/us${suffix}`,
      "en-CA": `/ca${suffix}`,
      "x-default": cleanPath,
    },
  };
}

/** Schema.org `areaServed` value for a page given its route region. */
export function schemaAreaServed(region?: RegionCode | null) {
  if (region === "us") return { "@type": "Country", name: "United States" };
  if (region === "ca") return { "@type": "Country", name: "Canada" };
  return [
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "Canada" },
  ];
}

/** The region for an ISO country code, or null when it is not one of ours. */
export function regionForCountry(iso: string): RegionCode | null {
  const match = regions.find((r) => r.iso === iso.toUpperCase());
  return match ? match.code : null;
}

/*
  Canada's IANA time zones, for when the visitor's country is unknown (local
  development, or a host other than Vercel). A browser reports the zone the
  machine is set to, and these names exist only for Canadian locations, so a
  match is a reliable "in Canada". U.S. zones need no list: anything that is
  not Canadian falls through to the default, which is the U.S.
*/
const CANADIAN_TIME_ZONES = new Set([
  "America/St_Johns", "America/Halifax", "America/Glace_Bay", "America/Moncton",
  "America/Goose_Bay", "America/Blanc-Sablon", "America/Toronto", "America/Montreal",
  "America/Nipigon", "America/Thunder_Bay", "America/Iqaluit", "America/Pangnirtung",
  "America/Atikokan", "America/Winnipeg", "America/Rainy_River", "America/Resolute",
  "America/Rankin_Inlet", "America/Regina", "America/Swift_Current", "America/Edmonton",
  "America/Cambridge_Bay", "America/Yellowknife", "America/Inuvik", "America/Creston",
  "America/Dawson_Creek", "America/Fort_Nelson", "America/Whitehorse", "America/Dawson",
  "America/Vancouver",
]);

/** "ca" for a Canadian time zone, otherwise null. */
export function regionForTimeZone(timeZone: string): RegionCode | null {
  return CANADIAN_TIME_ZONES.has(timeZone) || timeZone.startsWith("Canada/") ? "ca" : null;
}
