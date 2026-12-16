"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import Flag from "@/components/Flag";
import { trackEvent } from "@/components/GoogleAnalytics";
import { useRegion } from "@/components/RegionSwitcher";
import Reveal from "@/components/Reveal";
import { fadeLeft, fadeRight } from "@/lib/motion";
import { type RegionCode } from "@/lib/regions";
import { officeForRegion, phoneForRegion, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { contactSchema } from "@/lib/validation";

const NEED_OPTIONS = [
  "Not sure yet",
  "Accounting and bookkeeping",
  "Tax preparation and review",
  "Seasonal tax staff",
  "Audit support",
  "Payroll, AP and AR",
  "A dedicated team",
  "Reference call",
  "Security documentation",
] as const;

const TRIAL_POINTS = [
  "Real work from your queue",
  "Done in your software and templates",
  "Checked by your own reviewer",
  "No credit card needed",
] as const;

const DRAFT_KEY = "agp-trial-draft";

type DraftFields = {
  name: string;
  email: string;
  company: string;
  phone: string;
  need: string;
  software: string;
  notes: string;
};

const EMPTY_DRAFT: DraftFields = {
  name: "",
  email: "",
  company: "",
  phone: "",
  need: NEED_OPTIONS[0],
  software: "",
  notes: "",
};

type FieldErrors = Partial<Record<"name" | "email" | "company" | "phone" | "message", string>>;

/**
 * Closing dark-navy trial & contact band for the homepage.
 *
 * Syncs bidirectionally with the header's U.S. / Canada switch (phone line,
 * office address, country select, flag badge, and software placeholder) without
 * losing typed draft fields across route switches, and submits validated leads
 * straight to POST /api/contact (Supabase `leads` table).
 */
export default function TrialContactBand({ region }: { region?: RegionCode | null }) {
  const pathname = usePathname();
  const { region: ctxRegion, routeRegion, setRegion } = useRegion();
  const siteRegion: RegionCode = region ?? routeRegion ?? ctxRegion;

  const [country, setCountry] = useState<RegionCode>(siteRegion);
  const [draft, setDraft] = useState<DraftFields>(EMPTY_DRAFT);
  const [state, setState] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  /* Restore draft across `/us` <-> `/ca` region switches without dropping text. */
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) {
        setDraft({ ...EMPTY_DRAFT, ...(JSON.parse(saved) as Partial<DraftFields>) });
      }
    } catch {
      /* Ignore storage errors. */
    }
  }, []);

  /* Keep the form's country synced whenever the header site switch changes. */
  useEffect(() => {
    setCountry(siteRegion);
  }, [siteRegion]);

  const updateField = <K extends keyof DraftFields>(key: K, value: DraftFields[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        /* Ignore storage errors. */
      }
      return next;
    });
  };

  const handleCountryChange = (next: RegionCode) => {
    setCountry(next);
    setRegion(next, { scroll: false });
  };

  const activePhone = phoneForRegion(country);
  const activeOffice = officeForRegion(country);
  const softwarePlaceholder =
    country === "ca"
      ? "For example QuickBooks Online, Taxprep, CaseWare"
      : "For example QuickBooks Online, UltraTax CS, Drake";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = draft.name.trim();
    const email = draft.email.trim();
    const firm = draft.company.trim();
    const phone = draft.phone.trim();
    const need = draft.need.trim();
    const software = draft.software.trim();
    const notes = draft.notes.trim();

    if (!firm) {
      setErrors({ company: "Please enter your firm name" });
      form.querySelector<HTMLElement>('[name="company"]')?.focus();
      return;
    }

    const messageParts: string[] = [];
    if (software) messageParts.push(`Software: ${software}`);
    if (notes) messageParts.push(notes);

    const payload = {
      name,
      email,
      company: firm,
      phone,
      state: country === "ca" ? "Canada" : "United States",
      services: need ? [need] : [],
      message: messageParts.join("\n\n"),
      sourcePage: pathname,
      website: String(data.get("website") ?? ""),
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]) as keyof FieldErrors;
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      const firstKey = Object.keys(fieldErrors)[0];
      if (firstKey) {
        form.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      }
      return;
    }

    setState("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Something went wrong. Please try again.");
      }

      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* Ignore storage errors. */
      }
      setDraft(EMPTY_DRAFT);
      trackEvent("form_sent", { form_name: "home_trial" });
      setState("sent");
    } catch (error) {
      setState("error");
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  }

  return (
    <section
      id="contact"
      className="relative scroll-mt-24 overflow-hidden bg-[#041C3E] text-white"
    >
      {/* Top-right architectural glass tiles */}
      <span
        className="pointer-events-none absolute right-0 top-0 grid h-[132px] w-[132px] grid-cols-3 grid-rows-3"
        aria-hidden="true"
      >
        <i className="col-start-3 row-start-1 bg-[#0A2B52]" />
        <i className="col-start-2 row-start-1 bg-[#63DFE9]/15" />
        <i className="col-start-2 row-start-2 border border-[#63DFE9]/30" />
        <i className="col-start-1 row-start-2 bg-[#0A2B52]" />
        <i className="col-start-1 row-start-3 border border-white/15" />
      </span>

      {/* Bottom-left architectural glass tiles */}
      <span
        className="pointer-events-none absolute bottom-0 left-0 grid h-[132px] w-[132px] grid-cols-3 grid-rows-3"
        aria-hidden="true"
      >
        <i className="col-start-1 row-start-3 bg-[#0A2B52]" />
        <i className="col-start-1 row-start-2 border border-white/15" />
        <i className="col-start-2 row-start-2 bg-[#63DFE9]/15" />
        <i className="col-start-2 row-start-1 border border-[#63DFE9]/30" />
      </span>

      <div className="container relative py-16 md:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          {/* Left column: value prop, trial checks, and region-synced direct contact */}
          <Reveal variants={fadeRight}>
            <h2 className="text-[2.15rem] font-light leading-[1.06] tracking-[-0.025em] text-white sm:text-4xl lg:text-[3.1rem]">
              Short of <strong className="font-semibold text-white">accounting staff?</strong>
            </h2>

            <p className="mt-5 max-w-lg text-[16px] leading-[1.7] text-white/75">
              Tell us which role you need and what software you use. We&apos;ll come back with a
              price, a start date and a straight answer on whether we&apos;re a good fit. Then you
              can try us for three days, free.
            </p>

            <ul className="mt-7 space-y-3">
              {TRIAL_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-3 text-[15px] text-white/90">
                  <Check className="h-4 w-4 shrink-0 text-[#63DFE9]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 space-y-2 border-t border-white/15 pt-6">
              <a
                href={activePhone.phoneHref}
                className="flex items-center gap-2.5 text-[17px] font-semibold text-white transition-colors hover:underline hover:underline-offset-4"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#63DFE9]" aria-hidden="true" />
                <span>{activePhone.phone}</span>
              </a>

              <a
                href={site.emailHref}
                className="flex items-center gap-2.5 text-[16.5px] font-semibold text-white transition-colors hover:underline hover:underline-offset-4"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#63DFE9]" aria-hidden="true" />
                <span>{site.email}</span>
              </a>

              <p className="flex items-center gap-2.5 pt-0.5 text-[14.5px] text-white/65">
                <MapPin className="h-4 w-4 shrink-0 text-[#63DFE9]/80" aria-hidden="true" />
                <span>{activeOffice.address}</span>
              </p>
            </div>
          </Reveal>

          {/* Right column: clean white trial form card synced with country switch */}
          <Reveal variants={fadeLeft}>
            <div className="rounded-[14px] bg-white p-6 text-navy-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)] sm:p-9">
              {state === "sent" ? (
                  <div className="py-10 text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald/10">
                      <CheckCircle2 className="h-7 w-7 text-emerald" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-bold text-navy-deep">
                      Trial request received
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink-muted">
                      Thank you. A senior member of our team will respond within one business day
                      with pricing, a start date, and next steps for your 3-day free trial.
                    </p>
                    <button
                      type="button"
                      onClick={() => setState("idle")}
                      className="mt-6 text-[13.5px] font-semibold text-teal-deep underline-offset-4 hover:underline"
                    >
                      Send another request
                    </button>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} noValidate>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-[1.45rem] font-bold tracking-tight text-navy-deep">
                          Start a 3-day free trial
                        </h3>
                        <p className="mt-1 text-[13.5px] text-ink-muted">
                          We reply within one business day.
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-slate-50 px-3 py-1 text-[12px] font-semibold text-navy-deep">
                        <Flag code={country === "ca" ? "CA" : "US"} className="h-3.5" />
                        {country === "ca" ? "Canada" : "U.S."}
                      </span>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <TrialInput
                        id="trial-name"
                        label="Full name"
                        name="name"
                        value={draft.name}
                        onChange={(v) => updateField("name", v)}
                        required
                        autoComplete="name"
                        error={errors.name}
                      />
                      <TrialInput
                        id="trial-email"
                        label="Work email"
                        name="email"
                        type="email"
                        value={draft.email}
                        onChange={(v) => updateField("email", v)}
                        required
                        autoComplete="email"
                        error={errors.email}
                      />
                      <TrialInput
                        id="trial-company"
                        label="Firm name"
                        name="company"
                        value={draft.company}
                        onChange={(v) => updateField("company", v)}
                        required
                        autoComplete="organization"
                        error={errors.company}
                      />
                      <TrialInput
                        id="trial-phone"
                        label="Phone"
                        optional
                        name="phone"
                        type="tel"
                        value={draft.phone}
                        onChange={(v) => updateField("phone", v)}
                        autoComplete="tel"
                        error={errors.phone}
                      />

                      <div>
                        <label
                          htmlFor="trial-need"
                          className="mb-1.5 block text-[13px] font-semibold text-navy-deep"
                        >
                          What do you need?
                        </label>
                        <select
                          id="trial-need"
                          name="need"
                          value={draft.need}
                          onChange={(e) => updateField("need", e.target.value)}
                          className="h-11 w-full rounded-lg border border-input bg-white px-3.5 text-[14px] text-navy-deep transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                        >
                          {NEED_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="trial-country"
                          className="mb-1.5 block text-[13px] font-semibold text-navy-deep"
                        >
                          Country
                        </label>
                        <select
                          id="trial-country"
                          name="country"
                          value={country}
                          onChange={(e) =>
                            handleCountryChange(e.target.value === "ca" ? "ca" : "us")
                          }
                          className="h-11 w-full rounded-lg border border-input bg-white px-3.5 text-[14px] text-navy-deep transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                        >
                          <option value="us">United States</option>
                          <option value="ca">Canada</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="trial-software"
                          className="mb-1.5 block text-[13px] font-semibold text-navy-deep"
                        >
                          Software you use{" "}
                          <span className="font-normal text-ink-muted">(optional)</span>
                        </label>
                        <input
                          id="trial-software"
                          name="software"
                          type="text"
                          value={draft.software}
                          onChange={(e) => updateField("software", e.target.value)}
                          placeholder={softwarePlaceholder}
                          className="h-11 w-full rounded-lg border border-input bg-white px-3.5 text-[14px] text-navy-deep transition-colors placeholder:text-slate-400 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="trial-notes"
                          className="mb-1.5 block text-[13px] font-semibold text-navy-deep"
                        >
                          Anything else?{" "}
                          <span className="font-normal text-ink-muted">(optional)</span>
                        </label>
                        <textarea
                          id="trial-notes"
                          name="notes"
                          rows={3}
                          value={draft.notes}
                          onChange={(e) => updateField("notes", e.target.value)}
                          className="w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-[14px] text-navy-deep transition-colors placeholder:text-slate-400 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                        />
                      </div>
                    </div>

                    {/* Honeypot */}
                    <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
                      <label htmlFor="trial-website">Website</label>
                      <input
                        id="trial-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/5 p-3.5 text-[13px] text-destructive"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{formError}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={state === "submitting"}
                      className="group mt-6 inline-flex h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-teal px-7 text-[15px] font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-deep hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
                    >
                      {state === "submitting" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Sending request…
                        </>
                      ) : (
                        <>
                          Request my free trial
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  </form>
                )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function TrialInput({
  id,
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  optional = false,
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  optional?: boolean;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-navy-deep">
        {label}{" "}
        {optional && <span className="font-normal text-ink-muted">(optional)</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-11 w-full rounded-lg border bg-white px-3.5 text-[14px] text-navy-deep transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2",
          error
            ? "border-destructive focus:border-destructive focus:ring-destructive/20"
            : "border-input focus:border-teal focus:ring-teal/20"
        )}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[12px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
