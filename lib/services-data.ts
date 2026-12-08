/**
 * The five service lines, rewritten for the U.S. and Canadian markets.
 *
 * This file is the source of truth: the /services index, every
 * /services/[slug] page, the header dropdown, the footer column and the sitemap
 * all render from it. A service cannot exist without appearing in the nav and
 * cannot drift from the page that describes it, because there is only one copy
 * of the words.
 *
 * ── What changed from the global site ───────────────────────────────────────
 * The service names and scope are the client's. The copy around them is not:
 *
 *   · Non-North-American content removed. The global Spectrum of Taxes page
 *     claims UK, Australian and UAE tax expertise, which reads as a firm
 *     spread thin rather than one with depth. Canada came back in on 17
 *     October 2026, when the client opened a Canadian practice; the Canadian
 *     scope here is still thin until the client supplies it.
 *   · U.S. specifics added. Form numbers, filing deadlines, state nexus,
 *     AICPA/PCAOB references and busy-season framing — the things a U.S.
 *     partner is actually evaluating.
 *   · Every page now carries `whoItsFor` and `deliverables`, because "what
 *     exactly will land on my desk, and when" is the question the old pages
 *     never answered.
 *
 * Fields marked NEW did not exist on the source site and are drafted copy —
 * review those first.
 */

import type { RegionCode } from "@/lib/regions";

export type ServiceGroup = {
  name: string;
  items: string[];
};

export type Service = {
  slug: string;
  /** Short label for nav, cards and breadcrumbs. */
  name: string;
  /** Page H1. */
  heading: string;
  /** One line, used on the services index cards and in the header dropdown. */
  summary: string;
  /** Lead paragraphs on the detail page. */
  intro: string[];
  /** Heading above the scope list. */
  scopeHeading: string;
  /** The substance of the offer. */
  scope: string[];
  /** Optional grouped sub-services, rendered as a two-column matrix. */
  groups?: ServiceGroup[];
  /** NEW — three outcome chips shown under the hero. */
  outcomes: string[];
  /** NEW — who this line is built for. */
  whoItsFor: string[];
  /** NEW — what the client actually receives, and on what cadence. */
  deliverables: { item: string; cadence: string }[];
  /** Page-header photography, 1536x1024. See scripts/build-photo-assets.js. */
  imageHd: string;
  /** Lucide icon name, resolved through lib/icons.ts. */
  icon: string;
  meta: { title: string; description: string };
};

export const services: Service[] = [
  {
    slug: "dynamic-solutions-suite",
    name: "Dynamic Solutions Suite",
    heading: "Dynamic Solutions Suite",
    summary:
      "Accounting, tax, compliance and audit support delivered under one engagement, one manager and one set of service commitments.",
    intro: [
      "The Dynamic Solutions Suite consolidates bookkeeping, payroll, tax preparation, compliance, financial reporting and audit support into a single offshore engagement, governed by one engagement manager and one set of delivery commitments.",
      "Firms running four vendors across four service lines spend more time coordinating than reviewing. Somebody has to chase the bookkeeper for the numbers the tax preparer needs, reconcile two versions of the trial balance, and explain the client's history a fourth time. That coordination is unbilled partner work, and it is why multi-vendor offshore arrangements quietly cost more than the invoices suggest.",
      "This suite exists to remove that overhead. One relationship, one escalation path, one calendar, and a team that already knows the entity because they closed its books last month before they prepared its return.",
    ],
    scopeHeading:
      "Full-cycle bookkeeping, general ledger management and period-end close",
    scope: [
      "Payroll processing with federal, state, provincial and local compliance across multiple jurisdictions",
      "Tax return preparation and filing support across all entity types",
      "Financial statement preparation: P&L, balance sheet, cash flow and notes",
      "Management reporting packages and board-level MIS",
      "Regulatory compliance monitoring and filing calendar management",
      "Audit support, internal control documentation and working paper preparation",
      "Sales and use tax compliance, including multi-state nexus tracking",
      "1099 and W-2 information return preparation ahead of the January 31 deadline",
    ],
    groups: [
      {
        name: "Accounting",
        items: [
          "Bookkeeping and general ledger management",
          "Invoice preparation and purchase booking",
          "Accounts receivable and accounts payable management",
          "Bank and credit card reconciliation",
          "Month-end and year-end close",
          "MIS and management reporting",
        ],
      },
      {
        name: "Tax, Compliance & Audit",
        items: [
          "Federal and state return preparation",
          "Tax planning analysis and estimated payments",
          "Sales and use tax filings",
          "1099 and W-2 information returns",
          "Audit working papers and testing support",
          "Internal control documentation",
        ],
      },
    ],
    outcomes: ["One engagement manager", "One delivery calendar", "Whole finance function"],
    whoItsFor: [
      "Firms currently coordinating two or more offshore vendors",
      "Practices offering clients a full-service back office",
      "Finance teams that want accounting and tax handled by one bench",
    ],
    deliverables: [
      { item: "Closed books and reconciled accounts", cadence: "Monthly" },
      { item: "Management reporting pack", cadence: "Monthly" },
      { item: "Prepared returns, review-ready", cadence: "Per filing calendar" },
      { item: "Timesheets and task plan", cadence: "Daily / weekly" },
    ],
    imageHd: "/assets/services/dynamic-solutions-suite-hd.webp",
    icon: "Layers",
    meta: {
      title: "Dynamic Solutions Suite: Full-Service Offshore Accounting",
      description:
        "Bookkeeping, payroll, tax, compliance, reporting and audit support delivered under a single offshore engagement for U.S. and Canadian CPA firms and finance teams.",
    },
  },

  {
    slug: "elite-accounting-solutions",
    name: "Elite Accounting Solutions",
    heading: "Elite Accounting Solutions",
    summary:
      "Bookkeeping and month-end close maintained to audit-ready standards: consistently, at volume, and on your reporting calendar.",
    intro: [
      "Our core accounting service is built for U.S. and Canadian CPA firms and finance teams that need financial records maintained to audit-ready standards: consistently, at volume, and inside the reporting deadlines they have already promised their own clients.",
      "Audit-ready is a specific claim, and it is worth being precise about it. It means the trial balance ties, the reconciliations are complete and documented, supporting schedules exist for every material balance, and the file can be handed to a reviewer, or to next year's auditor, without a remediation exercise first.",
      "Getting there at volume takes both halves of the process. Automated categorisation and reconciliation matching handle the repetitive work at better than 95% first-pass accuracy. Qualified accountants handle the judgement calls, the exceptions and the review: three layers of it before anything reaches you.",
    ],
    scopeHeading: "Service scope",
    scope: [
      "Automated transaction processing, categorisation and GL coding",
      "Automated bank and credit card reconciliation with exception review",
      "Accounts payable: invoice processing, approval workflow, payment scheduling",
      "Accounts receivable: invoicing, collections support, aging analysis",
      "Fixed asset register maintenance and depreciation scheduling",
      "Month-end and year-end close with structured checklist governance",
      "Management accounts and reporting packages delivered to your calendar",
      "Cash flow monitoring, rolling forecasts and working capital reporting",
      "Multi-entity consolidation with intercompany elimination",
      "Prior-period cleanup and catch-up bookkeeping for onboarding clients",
    ],
    groups: [
      {
        name: "Transaction & Reconciliation",
        items: [
          "Invoicing and purchase booking",
          "Bank and credit card reconciliation",
          "Loan and intercompany reconciliation",
          "AR and AP management",
          "COGS and inventory calculations",
          "Fixed asset accounting and depreciation",
        ],
      },
      {
        name: "Reporting & Analysis",
        items: [
          "Monthly financial reporting packages",
          "P&L and balance sheet review schedules",
          "Cash flow statements and forecasting",
          "Budget-to-actual and variance analysis",
          "Comparative and trend analysis",
          "Power BI dashboards and presentations",
        ],
      },
    ],
    outcomes: ["Audit-ready books", "Three review layers", "Close on your calendar"],
    whoItsFor: [
      "CPA firms delivering client accounting services (CAS) at volume",
      "Firms inheriting clients with messy or incomplete prior-year books",
      "Corporate finance teams whose close is slipping past its deadline",
    ],
    deliverables: [
      { item: "Reconciled trial balance with supporting schedules", cadence: "Monthly" },
      { item: "Financial statement package", cadence: "Monthly" },
      { item: "Close checklist with open items documented", cadence: "Monthly" },
      { item: "Cash flow and working capital reporting", cadence: "Monthly or weekly" },
    ],
    imageHd: "/assets/services/elite-accounting-solutions-hd.webp",
    icon: "Calculator",
    meta: {
      title: "Elite Accounting Solutions: Audit-Ready Offshore Bookkeeping",
      description:
        "Transaction processing, automated reconciliation, AP/AR management and month-end close maintained to audit-ready standards for U.S. and Canadian firms.",
    },
  },

  {
    slug: "spectrum-of-taxes",
    name: "Spectrum of Taxes",
    heading: "Spectrum of Taxes",
    summary:
      "U.S. and Canadian return preparation across every entity type, prepared review-ready on your busy-season calendar.",
    intro: [
      "Our tax practice gives U.S. and Canadian CPA firms the offshore preparation capacity to absorb high-volume, deadline-driven return work across individual, corporate, partnership, trust and non-profit entities.",
      "Preparation is the constraint, not review. A firm can review far more returns than it can prepare, which is why January to April is a staffing problem rather than a capability one. We take preparation off the critical path so your reviewers spend the season reviewing.",
      "Returns arrive review-ready: the workpapers are complete, the diagnostics are cleared, the carryforwards tie to last year, and open questions are listed in writing rather than buried in the file. Our preparers work in your tax software (Drake, UltraTax CS, Lacerte, ProSeries, ProConnect, CCH Axcess) against your own review checklist.",
      "Nothing is signed or filed by ADAS Globus Pro. Your firm remains the preparer of record and holds the final review.",
    ],
    /*
      Canadian, per the client's 21 October document: "for the scope under
      taxes, remove the US filings and put more for Canadian taxes". The U.S.
      returns still appear on this page, in the two groups below, which are now
      labelled U.S. so a reader can tell the two countries apart.

      ⚠️ Drafted from standard CRA filings, not from a list the client
      supplied. Confirm each line is work the team actually does, and whether
      Quebec returns (TP-1, CO-17) belong here too.
    */
    scopeHeading: "U.S. and Canadian tax scope",
    scope: [
      "U.S. individual & business returns: Forms 1040, 1120, 1120-S, 1065, 1041 and 990",
      "Canadian personal, corporate & trust returns: T1, T2 (with GIFI), T3 and T5013",
      "State & local tax (SALT) and multi-state economic nexus filings",
      "Canadian indirect tax: GST/HST, QST and provincial sales tax (PST) returns",
      "U.S. information returns (1099, W-2) and Canadian slips (T4, T4A, T5)",
      "Cross-border and foreign reporting: Forms 5471/5472 and T1135 statements",
      "Estimated tax, instalments, extensions and amended return preparation",
      "Draft responses to IRS and CRA review notices, for your partner sign-off",
    ],
    groups: [
      {
        name: "U.S. Tax Filings",
        items: [
          "C & S Corporations: Forms 1120 and 1120-S",
          "Partnerships and LLCs: Form 1065 and Schedule K-1",
          "Individuals & Trusts: Forms 1040 and 1041",
          "Non-profits & Foundations: Forms 990 and 990-PF",
          "Foreign-owned entities: Forms 5471 and 5472",
          "Multi-state SALT, 1099 and W-2 filings",
        ],
      },
      {
        name: "Canadian Tax Filings",
        items: [
          "Individuals & self-employed: Form T1",
          "Corporations with GIFI schedules: Form T2",
          "Trusts and partnerships: Forms T3 and T5013",
          "GST/HST, QST and PST returns",
          "T4, T4A and T5 slips and summaries",
          "Foreign verification: Form T1135",
        ],
      },
    ],
    outcomes: ["Review-ready returns", "All entity types", "Built for busy season"],
    whoItsFor: [
      "Practices turning away returns between January and April",
      "Firms whose partners are preparing rather than reviewing in season",
      "Practices managing multi-state SALT or multi-province GST/HST complexity",
    ],
    deliverables: [
      { item: "Prepared return with cleared diagnostics", cadence: "Per agreed turnaround" },
      { item: "Complete workpaper file and carryforward tie-out", cadence: "With each return" },
      { item: "Open-items memo for reviewer", cadence: "With each return" },
      { item: "Filing calendar and extension tracking", cadence: "Ongoing" },
    ],
    imageHd: "/assets/services/spectrum-of-taxes-hd.webp",
    icon: "Receipt",
    meta: {
      title: "Tax Preparation Outsourcing for U.S. and Canadian CPA Firms: Spectrum of Taxes",
      description:
        "Offshore preparation of U.S. Forms 1040, 1120, 1120-S, 1065, 1041 and 990 and Canadian T1, T2 and T3 returns, plus SALT, 1099 and international information returns, delivered review-ready.",
    },
  },

  {
    slug: "audit-excellence",
    name: "Audit Excellence",
    heading: "Audit Excellence",
    summary:
      "Working papers, substantive testing and control documentation prepared to your firm's methodology and review protocol.",
    intro: [
      "Our audit support service is built for U.S. and Canadian CPA firms working under constrained assurance capacity: qualified offshore professionals who execute audit procedures, compile working papers and support engagements to your firm's own methodology and documentation standards.",
      "Audit support is the hardest offshore work to get right, because the deliverable is not a number but a file. A file that reaches the right conclusion with inadequate documentation fails peer review just as surely as one that reaches the wrong conclusion. Our professionals are trained on that distinction: GAAS, U.S. GAAP, PCAOB standards, AICPA guidance and Canadian accounting standards, applied to your templates rather than to a generic house style.",
      "Every engagement begins by learning your methodology: how you structure a file, how much documentation a testing conclusion carries, how exceptions are escalated, and what your reviewers expect to find where. That calibration happens during onboarding, not during the engagement.",
      "ADAS Globus Pro does not issue opinions and is not a licensed audit firm. We prepare; your firm reviews, concludes and signs.",
    ],
    scopeHeading: "Service scope",
    scope: [
      "Audit planning support: risk assessment, materiality determination, programme preparation",
      "Working paper preparation and documentation to your firm's templates",
      "Substantive testing: confirmations, vouching, tracing and analytical procedures",
      "Internal control evaluation and documentation, including flowcharts and narratives",
      "SOX Section 302 and 404 control testing and documentation support",
      "Compilation and review engagement preparation under SSARS",
      "Single Audit and Uniform Guidance support for government and non-profit entities",
      "Employee benefit plan audit support, including Form 5500 schedules",
      "Client-side SOC 2 readiness and control testing support",
      "Prior-year file review and carryforward preparation ahead of fieldwork",
    ],
    groups: [
      {
        name: "Assurance Engagements",
        items: [
          "Financial statement audits",
          "Internal audit support",
          "Operational audit",
          "Compliance and Single Audit",
          "Agreed-upon procedures (AUP)",
          "Compilations and reviews (SSARS)",
        ],
      },
      {
        name: "Specialist Engagements",
        items: [
          "Information systems (IT) audit support",
          "Forensic audit support",
          "Due diligence support",
          "ICFR and SOX 404 testing",
          "SOC 2 readiness support",
          "Employee benefit plan audits",
        ],
      },
    ],
    outcomes: ["GAAS, PCAOB, AICPA trained", "Your templates and protocol", "Twelve engagement types"],
    whoItsFor: [
      "Firms with more assurance work than assurance staff",
      "Practices facing peer review and tightening documentation expectations",
      "Firms wanting fieldwork prep done before the team arrives on site",
    ],
    deliverables: [
      { item: "Completed working paper sections", cadence: "Per engagement schedule" },
      { item: "Testing documentation and exception log", cadence: "With each section" },
      { item: "Control narratives and flowcharts", cadence: "Per engagement" },
      { item: "Open-items and follow-up list", cadence: "Weekly during fieldwork" },
    ],
    imageHd: "/assets/services/audit-excellence-hd.webp",
    icon: "ShieldCheck",
    meta: {
      title: "Audit Support Outsourcing for U.S. and Canadian CPA Firms: Audit Excellence",
      description:
        "Audit planning, working papers, substantive testing, control documentation and SOX support prepared to your firm's methodology by GAAS-trained professionals.",
    },
  },

  {
    slug: "dedicated-offshore-professionals",
    name: "Dedicated Offshore Accounting Professionals",
    heading: "Dedicated Offshore Accounting Professionals",
    summary:
      "A qualified accountant or a whole team, employed, trained and supervised by us, working inside your systems as part of your team.",
    intro: [
      "When you cannot hire locally at the grade you need, or cannot justify a full seat for the volume you have, this is the alternative: a trained accounting professional assigned to your firm, working your hours in your software, supervised by us.",
      "We are not a recruitment agency, and the distinction matters commercially. Every professional here is our employee: hired, trained, reviewed and developed by ADAS Globus Pro. You get the output of a supervised professional without the payroll, benefits, recruiting, onboarding, workspace or bad-hire risk that comes with adding to your own headcount.",
      "It also solves the problem an agency cannot: continuity. The person on your engagement is the person who learned your templates, sat through your onboarding and closed your books last month, and there is a trained second who can step in when they take leave.",
      "Available part-time, full-time or for the season. Most firms start part-time, because most firms do not need a whole seat on day one.",
    ],
    scopeHeading: "What every placement includes",
    scope: [
      "A dedicated professional matched to your platform and engagement requirements",
      "Working hours aligned to your time zone and your calendar",
      "Proficiency across your accounting, tax and workpaper software",
      "Structured reporting: daily timesheets and weekly task plans",
      "Ongoing training on U.S. and Canadian standards, annual tax law changes and platform releases",
      "A trained backup professional briefed on your engagement",
      "Engagement-manager oversight and internal review before delivery",
      "Individually signed confidentiality agreements",
    ],
    groups: [
      {
        name: "Engagement Models",
        items: [
          "Part-time: set hours each week against an agreed scope, the commonest starting point",
          "Full-time: a professional assigned exclusively to your firm",
          "Seasonal: capacity that arrives in January and stands down in May",
          "Dedicated team: a multi-grade bench for a permanent offshore function",
        ],
      },
      {
        name: "Roles We Place",
        items: [
          "Bookkeepers",
          "Staff, Junior and Senior Accountants",
          "Tax Preparers and Reviewers (U.S. and Canada)",
          "AP / AR Specialists and Payroll Support",
          "Audit Support",
          "Accounting Managers and Controllers",
        ],
      },
    ],
    outcomes: ["Employed and supervised by us", "Part-time, full-time or seasonal", "Potentially 60%+ below a full-time hire"],
    whoItsFor: [
      "Firms that have tried and failed to hire locally at this grade",
      "Practices wanting a permanent offshore bench rather than project help",
      "Finance teams with a structural gap rather than a temporary one",
    ],
    deliverables: [
      { item: "Candidate profiles matched to your requirement", cadence: "Within 1 week of scoping" },
      { item: "Onboarding on your templates and conventions", cadence: "Before live work" },
      { item: "Daily timesheets and weekly task plan", cadence: "Daily / weekly" },
      { item: "Engagement-manager review before delivery", cadence: "Every deliverable" },
    ],
    imageHd: "/assets/services/professional-hiring-hd.webp",
    /* Image filename intentionally unchanged — the artwork is the same, and
       renaming it would break the client's own asset library. */
    icon: "Users",
    meta: {
      title: "Dedicated Offshore Accounting Professionals for U.S. and Canadian CPA Firms",
      description:
        "Bookkeepers, accountants, tax preparers and reviewers employed and supervised by ADAS Globus Pro, working inside your software. Part-time, full-time or seasonal, with a 3-day free trial.",
    },
  },
];

export const serviceSlugs = services.map((s) => s.slug);

const serviceRegionOverrides: Partial<Record<RegionCode, Record<string, Partial<Service>>>> = {
  us: {
    "dynamic-solutions-suite": {
      summary:
        "U.S. accounting, federal and state tax, SALT compliance and audit support delivered under one engagement, one manager and one set of service commitments.",
      scope: [
        "Payroll processing with federal, state and local compliance across all 50 states",
        "Federal and state tax return preparation across 1040, 1120, 1120-S, 1065, 1041 and 990",
        "Financial statement preparation to US GAAP: P&L, balance sheet, cash flow and notes",
        "Management reporting packages and board-level MIS",
        "Regulatory compliance monitoring and IRS / state filing calendar management",
        "Audit support, internal control documentation and AICPA/PCAOB working paper preparation",
        "Sales and use tax compliance, including multi-state Wayfair nexus tracking",
        "1099 and W-2 information return preparation ahead of the January 31 deadline",
      ],
      meta: {
        title: "Dynamic Solutions Suite: Full-Service U.S. Offshore Accounting",
        description:
          "Bookkeeping, payroll, U.S. tax, SALT compliance, reporting and audit support delivered under a single offshore engagement for U.S. CPA firms.",
      },
    },
    "elite-accounting-solutions": {
      summary:
        "US GAAP bookkeeping and month-end close maintained to audit-ready standards: consistently, at volume, and on your reporting calendar.",
      intro: [
        "Our core accounting service is built for U.S. CPA firms and finance teams that need financial records maintained to audit-ready US GAAP standards: consistently, at volume, and inside the reporting deadlines they have already promised their own clients.",
        "Audit-ready is a specific claim, and it is worth being precise about it. It means the trial balance ties, the reconciliations are complete and documented, supporting schedules exist for every material balance, and the file can be handed to a reviewer, or to next year's auditor, without a remediation exercise first.",
        "Getting there at volume takes both halves of the process. Automated categorisation and reconciliation matching handle the repetitive work at better than 95% first-pass accuracy. Qualified accountants handle the judgement calls, the exceptions and the review: three layers of it before anything reaches you.",
      ],
      meta: {
        title: "Elite Accounting Solutions: Audit-Ready U.S. Bookkeeping",
        description:
          "Transaction processing, automated reconciliation, AP/AR management and US GAAP month-end close maintained to audit-ready standards for U.S. firms.",
      },
    },
    "spectrum-of-taxes": {
      summary:
        "U.S. federal, state and specialist return preparation across every entity type, prepared review-ready on your busy-season calendar.",
      intro: [
        "Our U.S. tax practice gives American CPA firms the offshore preparation capacity to absorb high-volume, deadline-driven return work across individual, corporate, partnership, trust and non-profit entities.",
        "Preparation is the constraint, not review. A firm can review far more returns than it can prepare, which is why January to April is a staffing problem rather than a capability one. We take preparation off the critical path so your reviewers spend the season reviewing.",
        "Returns arrive review-ready: the workpapers are complete, the diagnostics are cleared, the carryforwards tie to last year, and open questions are listed in writing rather than buried in the file. Our preparers work in your tax software (Drake, UltraTax CS, Lacerte, ProSeries, ProConnect, CCH Axcess) against your own review checklist.",
        "Nothing is signed or filed by ADAS Globus Pro. Your firm remains the preparer of record and holds the final review.",
      ],
      scopeHeading: "U.S. tax scope",
      scope: [
        "Individual returns: Form 1040 including Schedules A, C, D, E, K-1 flow-throughs and multi-state filings",
        "Corporate returns: Form 1120 and Form 1120-S with Schedule K-1 allocations and basis tracking",
        "Partnership returns: Form 1065 with capital account maintenance and partner Schedule K-1s",
        "Trust and estate returns: Form 1041 fiduciary income tax preparation",
        "Non-profit and foundation filings: Forms 990, 990-EZ, 990-N and 990-PF",
        "State and local tax (SALT): multi-state apportionment, economic nexus analysis and sales tax returns",
        "Information returns: Forms 1099-NEC, 1099-MISC, W-2 and W-3 ahead of the January 31 deadline",
        "International information reporting: Forms 5471, 5472, 8865 and FBAR workpapers",
        "Estimated tax calculations, extension projections (Forms 4868 / 7004) and amended returns",
      ],
      groups: [
        {
          name: "U.S. Income Tax Returns",
          items: [
            "C & S Corporations: Forms 1120 and 1120-S with Schedule K-1",
            "Partnerships and LLCs: Form 1065 and partner Schedule K-1s",
            "Individuals & Trusts: Forms 1040 and 1041 fiduciary filings",
            "Non-profits & Foundations: Forms 990, 990-EZ, 990-N and 990-PF",
            "Extension projections (Forms 4868 and 7004) and amended returns",
            "IRS notice and examination support workpapers",
          ],
        },
        {
          name: "SALT, Information & Foreign Reporting",
          items: [
            "Multi-state income, franchise and apportionment returns",
            "Economic nexus tracking and sales and use tax filings",
            "Information returns: Forms 1099-NEC, 1099-MISC, W-2 and W-3",
            "International reporting: Forms 5471, 5472 and 8865",
            "FBAR (FinCEN Form 114) and Form 8938 schedules",
            "Quarterly estimated tax and safe-harbour projections",
          ],
        },
      ],
      whoItsFor: [
        "U.S. CPA practices turning away returns between January and April",
        "Partners spending busy-season hours preparing instead of reviewing",
        "Firms managing multi-state SALT, K-1 flow-through and international filing complexity",
      ],
      meta: {
        title: "U.S. Tax Preparation Outsourcing for CPA Firms: Spectrum of Taxes",
        description:
          "Offshore preparation of U.S. Forms 1040, 1120, 1120-S, 1065, 1041 and 990, plus SALT, 1099 and international information returns, delivered review-ready.",
      },
    },
    "audit-excellence": {
      summary:
        "Working papers, substantive testing and control documentation prepared to U.S. GAAS, AICPA and PCAOB standards using your templates.",
      intro: [
        "Our audit support service is built for U.S. CPA firms working under constrained assurance capacity: qualified offshore professionals who execute audit procedures, compile working papers and support engagements to your firm's own methodology and documentation standards.",
        "Audit support is the hardest offshore work to get right, because the deliverable is not a number but a file. A file that reaches the right conclusion with inadequate documentation fails peer review just as surely as one that reaches the wrong conclusion. Our professionals are trained on U.S. GAAS, U.S. GAAP, PCAOB standards and AICPA guidance, applied to your templates rather than to a generic house style.",
        "Every engagement begins by learning your methodology: how you structure a file, how much documentation a testing conclusion carries, how exceptions are escalated, and what your reviewers expect to find where. That calibration happens during onboarding, not during the engagement.",
        "ADAS Globus Pro does not issue opinions and is not a licensed CPA or audit firm. We prepare; your firm reviews, concludes and signs.",
      ],
      meta: {
        title: "Audit Support Outsourcing for U.S. CPA Firms: Audit Excellence",
        description:
          "Audit planning, working papers, substantive testing, SSARS and SOX 404 support prepared to your U.S. firm's methodology.",
      },
    },
    "dedicated-offshore-professionals": {
      summary:
        "A qualified accountant trained on U.S. GAAP and federal/state compliance, employed and supervised by us, working inside your systems.",
      scope: [
        "A dedicated professional matched to your U.S. platform stack and engagement requirements",
        "Working hours aligned to your U.S. time zone (Eastern through Pacific) and filing calendar",
        "Proficiency across QuickBooks, Xero, UltraTax CS, Drake, Lacerte, ProConnect and CCH Axcess",
        "Structured reporting: daily timesheets and weekly task plans",
        "Ongoing training on U.S. GAAP, federal and state tax law changes and platform releases",
        "A trained backup professional briefed on your engagement",
        "Engagement-manager oversight and internal review before delivery",
        "Individually signed confidentiality agreements",
      ],
      groups: [
        {
          name: "Engagement Models",
          items: [
            "Part-time: set hours each week against an agreed scope, the commonest starting point",
            "Full-time: a professional assigned exclusively to your firm",
            "Seasonal: capacity that arrives in January and stands down in May",
            "Dedicated team: a multi-grade bench for a permanent offshore function",
          ],
        },
        {
          name: "Roles We Place",
          items: [
            "Bookkeepers",
            "Staff, Junior and Senior Accountants",
            "Tax Preparers and Reviewers (U.S.)",
            "AP / AR Specialists and Payroll Support",
            "Audit Support",
            "Accounting Managers and Controllers",
          ],
        },
      ],
      meta: {
        title: "Dedicated Offshore Accounting Professionals for U.S. CPA Firms",
        description:
          "U.S.-trained bookkeepers, accountants, tax preparers and reviewers employed and supervised by ADAS Globus Pro, working inside your software with a 3-day free trial.",
      },
    },
  },
  ca: {
    "dynamic-solutions-suite": {
      summary:
        "Canadian accounting, CRA tax compliance, GST/HST filings and assurance support delivered under one engagement, one manager and one set of service commitments.",
      scopeHeading: "Full-cycle Canadian bookkeeping, payroll and CRA compliance",
      scope: [
        "Payroll processing with federal and provincial compliance across all Canadian provinces and territories",
        "Tax return preparation across T1, T2 (with GIFI), T3 and T5013 filings",
        "Financial statement preparation to ASPE and IFRS: income statement, balance sheet, cash flow and notes",
        "Management reporting packages and board-level MIS",
        "CRA filing calendar monitoring, instalment tracking and corporate year-end scheduling",
        "Assurance support, CSRS 4200 compilation files, CaseWare working papers and internal control documentation",
        "Indirect tax compliance across GST, HST, QST and provincial sales taxes (PST/RST)",
        "T4, T4A and T5 slip and summary preparation ahead of the end-of-February CRA deadline",
      ],
      groups: [
        {
          name: "Accounting",
          items: [
            "Bookkeeping and general ledger management",
            "Invoice preparation and purchase booking",
            "Accounts receivable and accounts payable management",
            "Bank and credit card reconciliation",
            "Month-end and year-end close to ASPE / IFRS",
            "MIS and management reporting",
          ],
        },
        {
          name: "CRA Tax, Compliance & Assurance",
          items: [
            "T1, T2 and T3 return preparation",
            "GST/HST, QST and PST filings and ITC reconciliation",
            "T4, T4A, T5 and ROE payroll compliance",
            "T1135 foreign income verification schedules",
            "CaseWare working papers and testing support",
            "CSRS 4200 compilation and review working files",
          ],
        },
      ],
      meta: {
        title: "Dynamic Solutions Suite: Full-Service Canadian Offshore Accounting",
        description:
          "Bookkeeping, Canadian payroll, CRA tax, GST/HST compliance, ASPE reporting and assurance support under a single offshore engagement for Canadian CPA firms.",
      },
    },
    "elite-accounting-solutions": {
      summary:
        "ASPE and IFRS bookkeeping and month-end close maintained to audit-ready standards: consistently, at volume, and on your reporting calendar.",
      intro: [
        "Our core accounting service is built for Canadian CPA firms and finance teams that need financial records maintained to audit-ready ASPE or IFRS standards: consistently, at volume, and inside the reporting deadlines they have already promised their own clients.",
        "Audit-ready is a specific claim, and it is worth being precise about it. It means the trial balance ties, GIFI mapping is clean, reconciliations are complete and documented, supporting schedules exist for every material balance, and the file can be handed to a reviewer without a remediation exercise first.",
        "Getting there at volume takes both halves of the process. Automated categorisation and reconciliation matching handle the repetitive work at better than 95% first-pass accuracy. Qualified accountants handle the judgement calls, the exceptions and the review: three layers of it before anything reaches you.",
      ],
      meta: {
        title: "Elite Accounting Solutions: Audit-Ready Canadian Bookkeeping",
        description:
          "Transaction processing, automated reconciliation, AP/AR management and ASPE/IFRS month-end close maintained to audit-ready standards for Canadian firms.",
      },
    },
    "spectrum-of-taxes": {
      summary:
        "Canadian T1, T2, T3, T5013 and GST/HST return preparation prepared review-ready to CRA requirements on your firm's calendar.",
      intro: [
        "Our Canadian tax practice gives CPA and accounting firms in Canada the offshore preparation capacity to absorb high-volume, deadline-driven return work across individuals, Canadian-controlled private corporations, trusts and partnerships.",
        "Preparation is the constraint, not review. A firm can review far more returns than it can prepare, which is why late February through April is a staffing problem rather than a capability one. We take preparation off the critical path so your partners and managers spend the season reviewing.",
        "Returns arrive review-ready: GIFI schedules tie, carryforwards match prior-year Notices of Assessment, diagnostics are cleared, and open questions are listed in writing. Our preparers work inside your tax software (Taxprep, Cantax, ProFile, DT Max) against your own review checklist.",
        "Nothing is signed or filed by ADAS Globus Pro. Your firm remains the preparer on record and holds final sign-off.",
      ],
      scopeHeading: "Canadian tax scope",
      scope: [
        "Personal returns: T1 for individuals, including self-employment, rental, investment and capital gains schedules",
        "Corporate returns: T2 with GIFI financial statement schedules, for Canadian-controlled private corporations and other corporations",
        "Trust returns: T3 trust income tax and information returns, with T3 slips",
        "Partnership information returns: T5013 with partner slips",
        "GST/HST, QST and PST returns, with input tax credit reconciliation",
        "Information slips: T4, T4A and T5 slips and summaries, ahead of the end-of-February deadline",
        "Foreign reporting: T1135 foreign income verification statements",
        "Instalment scheduling, prior-year adjustments and amended returns",
        "Draft responses to CRA review letters and information requests, for your sign-off",
      ],
      groups: [
        {
          name: "Canadian Income Tax Returns",
          items: [
            "Individuals & proprietors: Form T1 with T2125, T776 and Schedule 3",
            "Corporations: Form T2 with GIFI financial statements and Schedule 100/125",
            "CCPC schedules: small business deduction, SRED schedules and RDTOH",
            "Trusts & estates: Form T3 with T3 beneficiary slips",
            "Partnerships: Form T5013 with partner allocations",
            "Non-profits & charities: T2 short and T3010 information returns",
          ],
        },
        {
          name: "Slips, Indirect Tax & CRA Compliance",
          items: [
            "Employment & investment slips: T4, T4A and T5 summaries",
            "GST/HST returns and Input Tax Credit (ITC) audits",
            "Provincial indirect tax: Quebec QST and BC/SK/MB PST",
            "Foreign asset reporting: Form T1135 verification statements",
            "CRA pre-assessment and post-assessment review support",
            "T1-ADJ and T2 amended filings",
          ],
        },
      ],
      whoItsFor: [
        "Canadian practices overloaded between February slip deadlines and April 30 T1 filings",
        "Partners spending review time preparing T2 corporate files and GIFI tie-outs",
        "Firms managing multi-province GST/HST, QST and PST compliance across clients",
      ],
      meta: {
        title: "Canadian Tax Preparation Outsourcing for CPA Firms: Spectrum of Taxes",
        description:
          "Offshore preparation of Canadian T1, T2, T3, T5013 and GST/HST returns, plus T4/T5 slips and T1135 filings, delivered review-ready to CRA requirements.",
      },
    },
    "audit-excellence": {
      summary:
        "Working papers, substantive testing, CSRS 4200 compilations and CSRE 2400 reviews prepared to Canadian assurance standards.",
      intro: [
        "Our assurance support service is built for Canadian CPA firms working under constrained capacity: qualified offshore professionals who execute working papers, compilation schedules and review procedures to your firm's own methodology and CaseWare templates.",
        "Assurance support is the hardest offshore work to get right, because the deliverable is not a number but a defensible file. Our professionals are trained on Canadian Assurance Standards (CAS), ASPE, IFRS, CSRS 4200 compilation standards and CSRE 2400 review engagements, applied directly to your templates rather than a generic house style.",
        "Every engagement begins by learning your methodology: how you index CaseWare files, how testing conclusions are documented, how exceptions are escalated, and what your quality reviewer expects to see.",
        "ADAS Globus Pro does not issue opinions or practice public accounting in any Canadian province. We prepare; your firm reviews, concludes and signs.",
      ],
      scope: [
        "Assurance planning support: risk assessment, materiality worksheets and programme setup",
        "CaseWare working paper preparation and documentation to your firm's templates",
        "Substantive testing: confirmations, vouching, tracing and analytical procedures",
        "CSRS 4200 compilation engagement files and note preparation",
        "CSRE 2400 review engagement analytical schedules and inquiry documentation",
        "Internal control evaluation and documentation, including flowcharts and narratives",
        "Not-for-profit and municipal assurance file preparation",
        "Prior-year file review and carryforward preparation ahead of fieldwork",
      ],
      groups: [
        {
          name: "Assurance & Compilation Files",
          items: [
            "Financial statement audits (CAS)",
            "Review engagements (CSRE 2400)",
            "Compilation engagements (CSRS 4200)",
            "Internal audit support",
            "Agreed-upon procedures",
            "Not-for-profit assurance files",
          ],
        },
        {
          name: "Specialist Engagements",
          items: [
            "Information systems (IT) audit support",
            "Forensic and special-purpose testing",
            "Due diligence workpapers",
            "ICFR and CSOX control testing",
            "SOC 2 readiness support",
            "Pension and benefit plan support",
          ],
        },
      ],
      outcomes: ["CAS, ASPE & CSRS 4200 trained", "Your CaseWare templates", "Three internal review layers"],
      meta: {
        title: "Assurance & Audit Support Outsourcing for Canadian CPA Firms: Audit Excellence",
        description:
          "Working papers, CSRS 4200 compilations, CSRE 2400 reviews and audit testing prepared in CaseWare to your Canadian firm's methodology.",
      },
    },
    "dedicated-offshore-professionals": {
      summary:
        "A qualified accountant trained on Canadian standards and CRA compliance, employed and supervised by us, working inside your systems.",
      scope: [
        "A dedicated professional matched to your Canadian software stack and engagement scope",
        "Working hours aligned to your Canadian time zone (Atlantic through Pacific)",
        "Proficiency across QuickBooks, Xero, Sage, CaseWare, Taxprep, Cantax and ProFile",
        "Structured reporting: daily timesheets and weekly task plans",
        "Ongoing training on ASPE, IFRS, CRA releases and federal/provincial tax changes",
        "A trained backup professional briefed on your engagement",
        "Engagement-manager oversight and internal review before delivery",
        "Individually signed confidentiality agreements",
      ],
      groups: [
        {
          name: "Engagement Models",
          items: [
            "Part-time: set hours each week against an agreed scope, the commonest starting point",
            "Full-time: a professional assigned exclusively to your firm",
            "Seasonal: capacity that arrives in February and stands down in May",
            "Dedicated team: a multi-grade bench for a permanent offshore function",
          ],
        },
        {
          name: "Roles We Place",
          items: [
            "Bookkeepers",
            "Staff, Junior and Senior Accountants",
            "Tax Preparers and Reviewers (Canada)",
            "AP / AR Specialists and Payroll Support",
            "Assurance & Compilation Support",
            "Accounting Managers and Controllers",
          ],
        },
      ],
      meta: {
        title: "Dedicated Offshore Accounting Professionals for Canadian CPA Firms",
        description:
          "Bookkeepers, accountants, tax preparers and reviewers trained on Canadian standards and employed by ADAS Globus Pro, with a 3-day free trial.",
      },
    },
  },
};

function applyServiceRegion(service: Service, region?: RegionCode | null): Service {
  if (!region) return service;
  const override = serviceRegionOverrides[region]?.[service.slug];
  if (!override) return service;
  return {
    ...service,
    ...override,
    meta: override.meta ?? service.meta,
  };
}

export function getServices(region?: RegionCode | null): Service[] {
  return services.map((service) => applyServiceRegion(service, region));
}

export function getService(slug: string, region?: RegionCode | null) {
  const found = services.find((s) => s.slug === slug);
  return found ? applyServiceRegion(found, region) : undefined;
}

/** The services index intro. */
export const servicesIntro = {
  heading: "Our Services",
  subheading:
    "One Offshore Bench, From Transaction Processing Through to Assurance Support",
  body: "Five service lines, each built to function as a scalable, accountable extension of a U.S. or Canadian practice or finance function: staffed by qualified professionals, run through three layers of review, and delivered inside the software you already use.",
  pillars: [
    "Trained on U.S. and Canadian standards, not adapted to them",
    "Automation where it removes error, people where judgement matters",
    "Your software, your templates, your sign-off",
  ],
  advantages: [
    "Overnight turnaround across U.S. and Canadian time zones",
    "Capacity that scales into busy season and back out",
    "A named engagement manager on every account",
    "Daily timesheets and weekly task visibility",
    "Built-in backup so leave never stalls a deadline",
  ],
};

export function getServicesIntro(region?: RegionCode | null) {
  if (region === "us") {
    return {
      ...servicesIntro,
      body: "Five service lines, each built to function as a scalable, accountable extension of a U.S. CPA firm or finance function: staffed by qualified professionals trained on U.S. GAAP, IRS and SALT rules, run through three layers of review, and delivered inside your own software.",
      pillars: [
        "Trained on U.S. GAAP, IRS and AICPA standards",
        "Automation where it removes error, people where judgement matters",
        "Your software, your templates, your sign-off",
      ],
      advantages: [
        "Overnight turnaround across U.S. time zones",
        ...servicesIntro.advantages.slice(1),
      ],
    };
  }
  if (region === "ca") {
    return {
      ...servicesIntro,
      body: "Five service lines, each built to function as a scalable, accountable extension of a Canadian CPA firm or finance function: staffed by qualified professionals trained on CRA rules, ASPE and Canadian filings, run through three layers of review, and delivered inside your own software.",
      pillars: [
        "Trained on CRA compliance, ASPE, IFRS and Canadian standards",
        "Automation where it removes error, people where judgement matters",
        "Your software, your templates, your sign-off",
      ],
      advantages: [
        "Overnight turnaround across Canadian time zones",
        ...servicesIntro.advantages.slice(1),
      ],
    };
  }
  return servicesIntro;
}
