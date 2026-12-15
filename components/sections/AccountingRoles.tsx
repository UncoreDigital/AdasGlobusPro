import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Flag from "@/components/Flag";
import Reveal, { RevealGroup, RevealItem } from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/Button";
import {
  engagementModels,
  getAccountingRoles,
  getTaxDesk,
  rolesIntro,
  type AccountingRole,
} from "@/lib/content";
import { getIcon } from "@/lib/icons";
import { staggerFast } from "@/lib/motion";
import { localizePath, type RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

const TAX_SLOT = 3;

export default function AccountingRoles({
  showCta = true,
  showEngagements = true,
  region,
}: {
  showCta?: boolean;
  showEngagements?: boolean;
  region?: RegionCode | null;
}) {
  const roles = getAccountingRoles(region);
  const desk = getTaxDesk(region);

  return (
    <section id="roles" className="section scroll-mt-24 bg-white">
      <div className="container">
        <SectionHeading
          eyebrow={rolesIntro.eyebrow}
          title="The People You Cannot"
          accent="Hire Fast Enough"
          lead={rolesIntro.lead}
          align="center"
        />

        <RevealGroup
          variants={staggerFast}
          className="mt-14 grid gap-4 sm:grid-flow-row-dense sm:grid-cols-2 lg:grid-cols-3"
        >
          {roles.slice(0, TAX_SLOT).map((role) => (
            <RoleCard key={role.name} role={role} />
          ))}
          <TaxDeskCard desk={desk} />
          {roles.slice(TAX_SLOT).map((role) => (
            <RoleCard key={role.name} role={role} />
          ))}
        </RevealGroup>

        {/* Engagement strip — links directly to the engagement model details. */}
        {showEngagements && (
          <Reveal className="mt-12">
            <div className="rounded-2xl border border-border bg-slate-50 p-7 sm:p-8">
              <p className="text-center text-[12px] font-bold uppercase tracking-[0.16em] text-brand">
                Every role, on the terms that suit the work
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {engagementModels.map((model) => {
                  const Icon = getIcon(model.icon);
                  return (
                    <li key={model.name}>
                      <Link
                        href={localizePath("/accounting-roles#engagement-models", region)}
                        className="group flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 transition-colors hover:border-accent/50"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent-dark transition-colors group-hover:bg-accent group-hover:text-navy-deep">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="flex-1 text-[14.5px] font-bold text-navy-deep transition-colors group-hover:text-brand">
                          {model.name}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-slate-400 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        )}

        {showCta && (
          <Reveal className="mt-10 flex justify-center">
            <Button href={localizePath("/contact", region)} variant="teal" size="lg">
              Tell us which role you need
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function TaskChips({ tasks }: { tasks: string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-5">
      {tasks.map((task) => (
        <li
          key={task}
          className="rounded-md bg-slate-50 px-2.5 py-1 text-[11.5px] font-medium text-slate-600"
        >
          {task}
        </li>
      ))}
    </ul>
  );
}

const cardClass =
  "card-edge group flex h-full flex-col p-7 transition-transform hover:-translate-y-1.5 hover:shadow-lift";

const iconPlateClass =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white";

function RoleCard({ role }: { role: AccountingRole }) {
  const Icon = getIcon(role.icon);
  return (
    <RevealItem className={cardClass}>
      <span className={iconPlateClass}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>

      <h3 className="mt-5 text-[16.5px] font-bold leading-snug text-navy-deep">{role.name}</h3>
      <p className="mt-3 flex-1 text-[14px] leading-[1.7] text-ink-muted">{role.body}</p>

      <TaskChips tasks={role.tasks} />
    </RevealItem>
  );
}

function TaxDeskCard({
  desk,
}: {
  desk: ReturnType<typeof getTaxDesk>;
}) {
  const Icon = getIcon(desk.icon);
  const singleCountry = desk.countries.length === 1 ? desk.countries[0] : null;

  return (
    <RevealItem className={cn(cardClass, "sm:col-span-2 sm:p-8")}>
      <div className="flex items-start gap-4">
        <span className={iconPlateClass}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-dark">
            {desk.eyebrow}
          </p>
          <h3 className="mt-1.5 flex items-center gap-2.5 text-[19px] font-bold leading-snug text-navy-deep">
            {singleCountry && <Flag code={singleCountry.code} className="h-[1.1rem]" />}
            {desk.heading}
          </h3>
        </div>
      </div>

      <p className="mt-4 text-[14px] leading-[1.7] text-ink-muted">{desk.lead}</p>

      {singleCountry ? (
        <div className="mt-5 grid flex-1 items-start gap-6 md:grid-cols-[1.15fr_1fr]">
          <div className="flex h-full flex-col">
            <p className="flex-1 text-[13.5px] leading-[1.7] text-ink-muted">
              {singleCountry.body}
            </p>
            <Link
              href={localizePath("/services/spectrum-of-taxes", singleCountry.region)}
              className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand transition-colors hover:text-brand-light"
            >
              Explore {singleCountry.code === "US" ? "U.S." : "Canadian"} tax scope
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <dl className="divide-y divide-border rounded-lg bg-slate-50 px-4 text-[12.5px] leading-snug">
            <div className="grid grid-cols-[6.25rem_1fr] gap-3 py-2.5">
              <dt className="text-ink-muted">Form numbers</dt>
              <dd className="font-semibold text-navy-deep">{singleCountry.forms}</dd>
            </div>
            <div className="grid grid-cols-[6.25rem_1fr] gap-3 py-2.5">
              <dt className="text-ink-muted">Key focus</dt>
              <dd className="font-semibold text-navy-deep">{singleCountry.focus}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="mt-6 grid flex-1 gap-7 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
          {desk.countries.map((country, i) => (
            <div key={country.code} className={cn("flex flex-col", i === 0 ? "md:pr-6" : "md:pl-6")}>
              <h4 className="flex items-center gap-2.5 text-[15.5px] font-bold leading-snug text-navy-deep">
                <Flag code={country.code} className="h-[1.05rem]" />
                {country.title}
              </h4>
              <p className="mt-2.5 flex-1 text-[13.5px] leading-[1.7] text-ink-muted">
                {country.body}
              </p>
              <dl className="mt-4 divide-y divide-border rounded-lg bg-slate-50 px-4 text-[12.5px] leading-snug">
                <div className="grid grid-cols-[6.25rem_1fr] gap-3 py-2.5">
                  <dt className="text-ink-muted">Form numbers</dt>
                  <dd className="font-semibold text-navy-deep">{country.forms}</dd>
                </div>
                <div className="grid grid-cols-[6.25rem_1fr] gap-3 py-2.5">
                  <dt className="text-ink-muted">Key focus</dt>
                  <dd className="font-semibold text-navy-deep">{country.focus}</dd>
                </div>
              </dl>
              <Link
                href={localizePath("/services/spectrum-of-taxes", country.region)}
                className="mt-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand transition-colors hover:text-brand-light"
              >
                Explore {country.code === "US" ? "U.S." : "Canadian"} tax scope
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </RevealItem>
  );
}
