"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Info, X } from "lucide-react";
import { PublicFooter } from "@/components/marketing/MarketingChrome";
import { MarketingThemeToggle } from "@/components/theme/ThemeProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { APP_NAME } from "@/lib/constants";

type PlanId = "basic" | "plus" | "business" | "business_pro" | "growth_flow";

interface PlanSpec {
  id: PlanId;
  name: string;
  yearlyMonthlyPrice: number;
  monthlyPrice: number;
  description: string;
  seats: string;
  baseResponses: string;
  maxResponses: string;
  enrichmentBase: string;
  enrichmentMax: string;
  responseOptions: Array<{ label: string; extraMonthly: number }>;
  featuresHeading: string;
  features: string[];
}

const PLANS: PlanSpec[] = [
  {
    id: "basic",
    name: "Basic",
    yearlyMonthlyPrice: 28,
    monthlyPrice: 39,
    description: "For individuals building fast, intuitive forms.",
    seats: "1",
    baseResponses: "100/mo",
    maxResponses: "750",
    enrichmentBase: "—",
    enrichmentMax: "—",
    responseOptions: [
      { label: "100", extraMonthly: 0 },
      { label: "250", extraMonthly: 10 },
      { label: "750", extraMonthly: 22 },
    ],
    featuresHeading: "Features you'll love:",
    features: [
      "Form builder with 8 question types",
      "Collect partial responses and completion stats",
      "Custom themes & typography options",
      "Integrate with spreadsheets, docs, and chat",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    yearlyMonthlyPrice: 56,
    monthlyPrice: 79,
    description: "For freelancers and educators creating beautiful forms.",
    seats: "3",
    baseResponses: "1,000/mo",
    maxResponses: "2,500",
    enrichmentBase: "50",
    enrichmentMax: "50",
    responseOptions: [
      { label: "1,000", extraMonthly: 0 },
      { label: "2,500", extraMonthly: 20 },
    ],
    featuresHeading: "Everything in Basic, and:",
    features: [
      `Remove ${APP_NAME} branding`,
      "Custom themes and brand presets",
      "Create custom form slugs",
      "Close date & response limit controls",
      "QR code & email share tools",
    ],
  },
  {
    id: "business",
    name: "Business",
    yearlyMonthlyPrice: 91,
    monthlyPrice: 129,
    description: "For teams building more powerful forms and connecting data across tools.",
    seats: "5",
    baseResponses: "10,000/mo",
    maxResponses: "50,000",
    enrichmentBase: "250",
    enrichmentMax: "250",
    responseOptions: [
      { label: "10,000", extraMonthly: 0 },
      { label: "25,000", extraMonthly: 45 },
      { label: "50,000", extraMonthly: 85 },
    ],
    featuresHeading: "Everything in Plus, and:",
    features: [
      "Reach global audiences with custom messages",
      "Conversion funnel & completion rate tracking",
      "CSV response export with formula protection",
      "Set custom response limits and close dates",
      "Priority workspace support",
    ],
  },
  {
    id: "business_pro",
    name: "Business Pro",
    yearlyMonthlyPrice: 140,
    monthlyPrice: 199,
    description: "For teams doing advanced lead gen, enrichment, and qualification.",
    seats: "5",
    baseResponses: "10,000/mo",
    maxResponses: "50,000",
    enrichmentBase: "500",
    enrichmentMax: "750",
    responseOptions: [
      { label: "10,000", extraMonthly: 0 },
      { label: "25,000", extraMonthly: 45 },
      { label: "50,000", extraMonthly: 85 },
    ],
    featuresHeading: "Everything in Business, and:",
    features: [
      "Lead enrichment (500/mo)",
      "Cross-form insights summary",
      "Follow-up question templates",
      "Response topic breakdown",
      "Duplicate form & snapshot controls",
    ],
  },
  {
    id: "growth_flow",
    name: "Growth Flow",
    yearlyMonthlyPrice: 266,
    monthlyPrice: 379,
    description: "For going beyond lead gen with automated messages and workflows.",
    seats: "5",
    baseResponses: "10,000/mo",
    maxResponses: "50,000",
    enrichmentBase: "1,500",
    enrichmentMax: "5,000",
    responseOptions: [
      { label: "10,000", extraMonthly: 0 },
      { label: "25,000", extraMonthly: 45 },
      { label: "50,000", extraMonthly: 85 },
    ],
    featuresHeading: "Everything in Business Pro, and:",
    features: [
      "Extended enrichment (1.5k/mo)",
      "Multi-team insights overview",
      "Contacts & Automations add-on included",
      "Automated follow-up workflows",
      "Segmentation & conversion tracking",
    ],
  },
];

const COMPARISON_ROWS: Array<{
  label: string;
  values: Record<PlanId, string>;
}> = [
  {
    label: "Number of forms",
    values: {
      basic: "Unlimited",
      plus: "Unlimited",
      business: "Unlimited",
      business_pro: "Unlimited",
      growth_flow: "Unlimited",
    },
  },
  {
    label: "Questions per form",
    values: {
      basic: "Unlimited",
      plus: "Unlimited",
      business: "Unlimited",
      business_pro: "Unlimited",
      growth_flow: "Unlimited",
    },
  },
  {
    label: "Seats",
    values: {
      basic: "1",
      plus: "3",
      business: "5",
      business_pro: "5",
      growth_flow: "5",
    },
  },
  {
    label: "Monthly response base",
    values: {
      basic: "100",
      plus: "1,000",
      business: "10,000",
      business_pro: "10,000",
      growth_flow: "10,000",
    },
  },
  {
    label: "Maximum monthly response limit",
    values: {
      basic: "750",
      plus: "2,500",
      business: "50,000",
      business_pro: "50,000",
      growth_flow: "50,000",
    },
  },
  {
    label: "Monthly enrichment base",
    values: {
      basic: "—",
      plus: "50",
      business: "250",
      business_pro: "500",
      growth_flow: "1,500",
    },
  },
  {
    label: "Maximum monthly enrichment limit",
    values: {
      basic: "—",
      plus: "50",
      business: "250",
      business_pro: "750",
      growth_flow: "5,000",
    },
  },
];

function PlanBadgeIcon({ index }: { index: number }): React.ReactElement {
  const colors = ["#584A69", "#7E4E9E", "#6B3F9E", "#9333EA", "#A855F7"];
  const color = colors[index % colors.length];
  return (
    <svg viewBox="0 0 28 24" className="h-5 w-6" aria-hidden="true">
      <circle cx="8" cy="12" r="4.5" fill={color} opacity="0.85" />
      <circle cx="17" cy="12" r="4.5" fill={color} opacity="0.55" />
      {index >= 1 ? <circle cx="12.5" cy="7" r="3.5" fill={color} opacity="0.7" /> : null}
      {index >= 3 ? <circle cx="12.5" cy="17" r="3.5" fill={color} opacity="0.45" /> : null}
    </svg>
  );
}

export default function PricingPage(): React.ReactElement {
  const { showToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>("business");
  const [yearly, setYearly] = useState<boolean>(true);
  const [responseOptionIdx, setResponseOptionIdx] = useState<number>(0);
  const [addOnEnabled, setAddOnEnabled] = useState<boolean>(false);
  const [addonsOpen, setAddonsOpen] = useState<boolean>(false);
  const [discountInput, setDiscountInput] = useState<string>("");
  const [discountApplied, setDiscountApplied] = useState<boolean>(false);
  const [enterpriseOpen, setEnterpriseOpen] = useState<boolean>(false);

  const selectedPlan = useMemo(
    () => PLANS.find((p) => p.id === selectedPlanId) ?? PLANS[2],
    [selectedPlanId]
  );

  const safeResponseOption =
    selectedPlan.responseOptions[responseOptionIdx] ?? selectedPlan.responseOptions[0];

  const handleSelectPlan = (id: PlanId) => {
    setSelectedPlanId(id);
    setResponseOptionIdx(0);
    if (id === "growth_flow") {
      setAddOnEnabled(false);
    }
  };

  const monthlyListTotal =
    selectedPlan.monthlyPrice +
    safeResponseOption.extraMonthly +
    (addOnEnabled && selectedPlan.id !== "growth_flow" ? 25 : 0);

  const yearlyListTotal = monthlyListTotal * 12;
  const yearlyDiscountAmount = yearly ? Math.round(yearlyListTotal * 0.3) : 0;
  const extraPromoDiscount = discountApplied ? 25 : 0;
  const dueToday = Math.max(
    0,
    (yearly ? yearlyListTotal - yearlyDiscountAmount : monthlyListTotal) - extraPromoDiscount
  );

  const displayMonthlyPrice = (plan: PlanSpec) =>
    yearly ? plan.yearlyMonthlyPrice : plan.monthlyPrice;

  const steps = [
    { num: 1 as const, label: "Choose a plan" },
    { num: 2 as const, label: "Choose add-ons" },
    { num: 3 as const, label: "Billing and payment" },
    { num: 4 as const, label: "Confirmation" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8] text-ink">
      {/* Top 4-Step Checkout Header matching 134304 */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-borderSubtle px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="text-[13px] font-semibold text-ink hover:text-ink-muted shrink-0"
        >
          {APP_NAME}
        </Link>

        <nav
          aria-label="Plan selection steps"
          className="hidden md:flex items-center gap-3 text-[12px]"
        >
          {steps.map((s, idx) => {
            const active = step === s.num;
            const completed = step > s.num;
            return (
              <React.Fragment key={s.num}>
                <button
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`inline-flex items-center gap-2 rounded-pill px-2 py-1 transition-colors ${
                    active
                      ? "font-semibold text-ink"
                      : completed
                      ? "text-ink-muted hover:text-ink"
                      : "text-ink-subtle hover:text-ink-muted"
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full text-[11px] font-semibold inline-flex items-center justify-center ${
                      active
                        ? "bg-[#262027] text-white"
                        : completed
                        ? "bg-upgrade text-white"
                        : "bg-[#EAE8EC] text-ink-muted"
                    }`}
                  >
                    {completed ? <Check className="h-3 w-3" /> : s.num}
                  </span>
                  <span>{s.label}</span>
                </button>
                {idx < steps.length - 1 ? (
                  <span className="w-8 border-t border-dashed border-[#D1CED4]" />
                ) : null}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <MarketingThemeToggle />
          <Link
            href="/workspace"
            aria-label="Close pricing and return to workspace"
            className="p-1.5 rounded-control hover:bg-appBg text-ink-muted hover:text-ink transition-colors"
          >
            <X className="h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 xl:grid-cols-12">
        {/* Left Main Area */}
        <main className="xl:col-span-9 p-4 sm:p-8 space-y-8 min-w-0">
          {step === 1 || step === 2 ? (
            <>
              <div className="rounded-card bg-white border border-borderSubtle p-6 sm:p-8 space-y-8 shadow-soft">
                <div className="text-center space-y-2">
                  <h1 className="text-[28px] sm:text-[34px] font-medium tracking-tight text-ink">
                    Plans that grow with you
                  </h1>
                  <p className="text-[14px] text-ink-muted">
                    Find a plan that fits your needs, or talk to Sales about an{" "}
                    <button
                      type="button"
                      onClick={() => setEnterpriseOpen(true)}
                      className="text-ink underline underline-offset-4 hover:text-ink-muted"
                    >
                      Enterprise-level plan
                    </button>
                    .
                  </p>
                </div>

                {step === 2 ? (
                  <div className="rounded-card border border-borderSubtle bg-[#FAF9FB] p-6 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-[18px] font-semibold text-ink">
                          Enhance your {selectedPlan.name} plan with add-ons
                        </h2>
                        <p className="text-[13px] text-ink-muted mt-1">
                          Optional visual add-on preview (included free on Growth Flow).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-[13px] font-medium text-ink underline underline-offset-4"
                      >
                        Back to plans
                      </button>
                    </div>
                    <label className="flex items-start gap-3 rounded-card border border-borderSubtle bg-white p-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPlan.id === "growth_flow" || addOnEnabled}
                        disabled={selectedPlan.id === "growth_flow"}
                        onChange={(e) => setAddOnEnabled(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-primary"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] font-semibold text-ink">
                            Contacts &amp; Automations add-on
                          </span>
                          <span className="text-[13px] font-medium text-ink">
                            {selectedPlan.id === "growth_flow" ? "Included free" : "+25 USD/mo"}
                          </span>
                        </div>
                        <p className="text-[13px] text-ink-muted mt-1">
                          Contact profiles, automated follow-up emails, and segmentation workflows.
                        </p>
                      </div>
                    </label>
                  </div>
                ) : null}

                {/* 5 Plan Cards matching 134304 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
                  {PLANS.map((plan, index) => {
                    const isSelected = plan.id === selectedPlanId;
                    return (
                      <div
                        key={plan.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectPlan(plan.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleSelectPlan(plan.id);
                          }
                        }}
                        className={`rounded-card border p-4 flex flex-col justify-between gap-4 cursor-pointer transition-all text-left ${
                          isSelected
                            ? "border-[#262027] ring-1 ring-[#262027] bg-white shadow-card"
                            : "border-borderSubtle bg-white hover:border-[#C9C4CC]"
                        }`}
                      >
                        <div className="space-y-3">
                          <PlanBadgeIcon index={index} />

                          <div>
                            <h2 className="text-[17px] font-medium text-ink">{plan.name}</h2>
                            <div className="mt-1 flex items-baseline gap-1">
                              <span className="text-[22px] font-semibold text-ink tabular-nums">
                                {displayMonthlyPrice(plan)} USD
                              </span>
                              <span className="text-[12px] text-ink-muted">/mo</span>
                            </div>
                            <p className="text-[11px] text-ink-muted">
                              {yearly ? "Billed yearly" : "Billed monthly"}
                            </p>
                          </div>

                          <p className="text-[12px] text-ink-muted leading-snug min-h-[48px]">
                            {plan.description}
                          </p>

                          <div className="space-y-1.5 border-y border-borderSubtle py-2.5 text-[12px]">
                            <div className="flex items-center justify-between">
                              <span className="text-ink-muted">Seats</span>
                              <span className="font-medium text-ink">{plan.seats}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-ink-muted">Responses</span>
                              <span className="font-medium text-ink">{plan.baseResponses}</span>
                            </div>
                            <p className="text-ink-muted pt-0.5">Unlimited forms</p>
                          </div>

                          <div className="space-y-2">
                            <p className="text-[12px] font-medium text-ink">{plan.featuresHeading}</p>
                            <ul className="space-y-2">
                              {plan.features.map((feat) => (
                                <li
                                  key={feat}
                                  className="flex items-start gap-1.5 text-[11.5px] text-ink-muted leading-snug"
                                >
                                  <Check className="h-3.5 w-3.5 text-ink shrink-0 mt-0.5" />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <a
                          href="#compare-features"
                          onClick={(e) => e.stopPropagation()}
                          className="text-center text-[12px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted pt-2"
                        >
                          View all features
                        </a>
                      </div>
                    );
                  })}
                </div>

                <p className="text-center text-[13px] text-ink-muted">
                  Need a plan for HR teams?{" "}
                  <button
                    type="button"
                    onClick={() => setEnterpriseOpen(true)}
                    className="text-ink underline underline-offset-4 hover:text-ink-muted"
                  >
                    See Talent &amp; Enterprise details
                  </button>
                </p>

                {/* Enterprise Card matching 134323 */}
                <div className="rounded-card border border-[#D8B4F8] bg-white p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-[20px] font-medium text-ink">Enterprise</h2>
                      <p className="text-[13px] text-ink-muted mt-1 max-w-xl">
                        Custom plans to support your growth with bespoke response limits, dedicated
                        account management, and enterprise-grade security.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnterpriseOpen(true)}
                      className="h-9 px-4 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[13px] font-medium shrink-0 transition-colors"
                    >
                      Contact Sales
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {[
                      {
                        title: "Bespoke responses and seats",
                        desc: "Bespoke limits on responses or users across your organization.",
                      },
                      {
                        title: "VIP account management",
                        desc: "Dedicated workspace onboarding and guidance.",
                      },
                      {
                        title: "Enterprise-grade security",
                        desc: "Strict ownership isolation and compliance controls.",
                      },
                      {
                        title: "Custom domain & branding",
                        desc: "Stay on brand with custom slugs and white-label options.",
                      },
                      {
                        title: "Tailored onboarding",
                        desc: "Step-by-step migration for your existing forms.",
                      },
                      {
                        title: "Priority expert support",
                        desc: "Fast guidance for builder and analytics setup.",
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="rounded-control border border-borderSubtle bg-[#FAF9FB] p-3.5 space-y-1"
                      >
                        <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                          <Check className="h-3.5 w-3.5 text-ink shrink-0" />
                          <span>{item.title}</span>
                        </div>
                        <p className="text-[11.5px] text-ink-muted pl-5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Compare all features table matching 134323 / 134340 */}
              <section id="compare-features" className="space-y-5">
                <h2 className="text-[22px] font-medium text-center text-ink">
                  Compare all features
                </h2>

                <div className="rounded-card bg-white border border-borderSubtle overflow-x-auto shadow-soft">
                  <table className="w-full min-w-[760px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-borderSubtle">
                        <th className="p-5 align-middle w-[240px]">
                          <div className="inline-flex items-center rounded-control border border-borderSubtle bg-[#F7F7F8] p-1 text-[12px]">
                            <button
                              type="button"
                              onClick={() => setYearly(false)}
                              className={`px-3 py-1 rounded-[6px] font-medium transition-colors ${
                                !yearly ? "bg-white text-ink shadow-soft" : "text-ink-muted"
                              }`}
                            >
                              Monthly
                            </button>
                            <button
                              type="button"
                              onClick={() => setYearly(true)}
                              className={`px-3 py-1 rounded-[6px] font-medium transition-colors inline-flex items-center gap-1.5 ${
                                yearly ? "bg-white text-ink shadow-soft" : "text-ink-muted"
                              }`}
                            >
                              <span>Yearly</span>
                              <span className="rounded-full bg-[#DCFCE7] text-[#166534] px-1.5 py-0.5 text-[10px] font-semibold">
                                Save 30%
                              </span>
                            </button>
                          </div>
                        </th>
                        {PLANS.map((plan) => (
                          <th key={plan.id} className="p-5 text-center border-l border-borderSubtle">
                            <div className="text-[13px] font-semibold text-ink">{plan.name}</div>
                            <div className="text-[14px] font-semibold text-ink mt-1 tabular-nums">
                              {displayMonthlyPrice(plan)} USD{" "}
                              <span className="text-[11px] font-normal text-ink-muted">/mo</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSelectPlan(plan.id)}
                              className={`mt-2.5 h-8 px-3 rounded-[6px] border text-[12px] font-medium transition-colors ${
                                selectedPlanId === plan.id
                                  ? "border-[#262027] bg-[#262027] text-white"
                                  : "border-borderSubtle bg-white hover:bg-appBg text-ink"
                              }`}
                            >
                              {selectedPlanId === plan.id ? "Selected" : `Get ${plan.name}`}
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-borderSubtle text-[13px]">
                      <tr className="bg-[#FAF9FB]">
                        <td
                          colSpan={6}
                          className="px-5 py-3 text-[13px] font-semibold text-ink"
                        >
                          Usage limits
                        </td>
                      </tr>
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.label} className="hover:bg-[#FAF9FB]/60">
                          <td className="px-5 py-3.5 text-ink">
                            <span className="inline-flex items-center gap-1.5">
                              <span>{row.label}</span>
                              <Info className="h-3.5 w-3.5 text-ink-subtle" />
                            </span>
                          </td>
                          {PLANS.map((plan) => (
                            <td
                              key={plan.id}
                              className="px-5 py-3.5 text-center text-ink-muted border-l border-borderSubtle tabular-nums"
                            >
                              {row.values[plan.id]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : step === 3 ? (
            <div className="rounded-card bg-white border border-borderSubtle p-8 space-y-5 shadow-soft max-w-2xl mx-auto">
              <h1 className="text-[24px] font-medium text-ink">
                Billing &amp; Checkout Preview ({selectedPlan.name})
              </h1>
              <p className="text-[14px] text-ink-muted leading-relaxed">
                This is a student assignment project: no payment processing or credit card fields
                are collected. All core form builder, public sharing, and analytics features are
                already available in your workspace.
              </p>
              <div className="rounded-card border border-borderSubtle bg-[#FAF9FB] p-4 text-[13px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Selected plan</span>
                  <span className="font-semibold text-ink">{selectedPlan.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Billing cycle</span>
                  <span className="font-medium text-ink">{yearly ? "Yearly" : "Monthly"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Responses included</span>
                  <span className="font-medium text-ink">{safeResponseOption.label}/mo</span>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="h-10 px-4 rounded-control border border-borderSubtle text-[13px] font-medium text-ink hover:bg-appBg"
                >
                  Back to plans
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="h-10 px-5 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[13px] font-medium"
                >
                  Preview confirmation
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-card bg-white border border-borderSubtle p-8 space-y-5 shadow-soft max-w-2xl mx-auto text-center">
              <div className="mx-auto h-11 w-11 rounded-full bg-[#DCFCE7] text-[#166534] inline-flex items-center justify-center">
                <Check className="h-5 w-5" />
              </div>
              <h1 className="text-[24px] font-medium text-ink">
                {selectedPlan.name} preview ready
              </h1>
              <p className="text-[14px] text-ink-muted">
                No charge was made. Head into your workspace to create, customize, publish, and
                analyze conversational forms right away.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Link
                  href="/workspace"
                  className="h-10 px-6 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[13px] font-medium inline-flex items-center"
                >
                  Open workspace
                </Link>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="h-10 px-4 rounded-control border border-borderSubtle text-[13px] font-medium text-ink hover:bg-appBg"
                >
                  Compare plans again
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Right Sticky Order Summary matching 134304 */}
        <aside className="xl:col-span-3 border-t xl:border-t-0 xl:border-l border-borderSubtle bg-white p-5 sm:p-6">
          <div className="xl:sticky xl:top-20 space-y-4">
            {/* Monthly / Yearly Toggle */}
            <div className="grid grid-cols-2 rounded-control border border-borderSubtle bg-[#F7F7F8] p-1 text-[13px]">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`h-9 rounded-[6px] font-medium transition-colors ${
                  !yearly ? "bg-white text-ink shadow-soft" : "text-ink-muted hover:text-ink"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`h-9 rounded-[6px] font-medium transition-colors inline-flex items-center justify-center gap-1.5 ${
                  yearly ? "bg-white text-ink shadow-soft" : "text-ink-muted hover:text-ink"
                }`}
              >
                <span>Yearly</span>
                <span className="rounded-full bg-[#DCFCE7] text-[#166534] px-1.5 py-0.5 text-[10px] font-semibold">
                  Save 30%
                </span>
              </button>
            </div>

            {/* Step 1 Summary Box */}
            <div className="rounded-card border border-borderSubtle bg-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <span className="h-5 w-5 rounded-full bg-[#262027] text-white text-[11px] inline-flex items-center justify-center">
                  1
                </span>
                <span>Your new {selectedPlan.name} plan</span>
              </div>

              <div>
                <label
                  htmlFor="responses-select"
                  className="block text-[12px] text-ink-muted mb-1"
                >
                  Responses per month
                </label>
                <div className="relative">
                  <select
                    id="responses-select"
                    value={responseOptionIdx}
                    onChange={(e) => setResponseOptionIdx(Number(e.target.value))}
                    className="w-full h-10 appearance-none rounded-control border border-borderSubtle bg-white px-3 pr-8 text-[13px] text-ink focus:outline-none focus:border-primary"
                  >
                    {selectedPlan.responseOptions.map((opt, idx) => (
                      <option key={opt.label} value={idx}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 text-ink-muted pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Step 2 Add-on Box */}
            <div className="rounded-card border border-borderSubtle bg-white p-4">
              <button
                type="button"
                onClick={() => setAddonsOpen((prev) => !prev)}
                className="w-full flex items-center justify-between text-[13px] font-medium text-ink"
              >
                <span className="flex items-center gap-2">
                  <span className="h-5 w-5 rounded-full bg-[#EAE8EC] text-ink text-[11px] font-semibold inline-flex items-center justify-center">
                    2
                  </span>
                  <span>Enhance your plan with add-ons</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-ink-muted transition-transform ${
                    addonsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {addonsOpen ? (
                <label className="mt-3 pt-3 border-t border-borderSubtle flex items-start gap-2.5 text-[12px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedPlan.id === "growth_flow" || addOnEnabled}
                    disabled={selectedPlan.id === "growth_flow"}
                    onChange={(e) => setAddOnEnabled(e.target.checked)}
                    className="mt-0.5 accent-primary"
                  />
                  <span className="text-ink-muted">
                    Contacts &amp; Automations (
                    {selectedPlan.id === "growth_flow" ? "Included" : "+25 USD/mo"})
                  </span>
                </label>
              ) : null}
            </div>

            {/* Discount + Totals Box */}
            <div className="rounded-card border border-borderSubtle bg-white p-4 space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  placeholder="Discount code"
                  aria-label="Discount code"
                  className="flex-1 h-9 px-3 rounded-[6px] border border-borderSubtle bg-[#FAF9FB] text-[12px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  disabled={!discountInput.trim()}
                  onClick={() => {
                    setDiscountApplied(true);
                    showToast("Preview discount applied", {
                      description: "Applied 25 USD sample discount to summary.",
                      variant: "success",
                    });
                  }}
                  className="h-9 px-3 rounded-[6px] border border-borderSubtle bg-white text-[12px] font-medium text-ink hover:bg-appBg disabled:opacity-50"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-2 text-[13px] border-t border-borderSubtle pt-3">
                <div className="flex items-center justify-between font-medium text-ink">
                  <span>{selectedPlan.name}</span>
                  <span className="tabular-nums">
                    {yearly
                      ? `${(selectedPlan.monthlyPrice * 12).toLocaleString()} USD`
                      : `${selectedPlan.monthlyPrice} USD`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px] text-ink-muted">
                  <span>• {safeResponseOption.label} responses/mo</span>
                  <span className="tabular-nums">
                    +
                    {yearly
                      ? safeResponseOption.extraMonthly * 12
                      : safeResponseOption.extraMonthly}{" "}
                    USD
                  </span>
                </div>
                {addOnEnabled && selectedPlan.id !== "growth_flow" ? (
                  <div className="flex items-center justify-between text-[12px] text-ink-muted">
                    <span>• Contacts &amp; Automations</span>
                    <span className="tabular-nums">+{yearly ? 300 : 25} USD</span>
                  </div>
                ) : null}
                {yearly ? (
                  <div className="flex items-center justify-between text-[12px] text-ink-muted">
                    <span>Yearly discount (30%)</span>
                    <span className="tabular-nums">-{yearlyDiscountAmount} USD</span>
                  </div>
                ) : null}
                {discountApplied ? (
                  <div className="flex items-center justify-between text-[12px] text-[#166534]">
                    <span>Sample promo</span>
                    <span className="tabular-nums">-25 USD</span>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-borderSubtle pt-3 flex items-baseline justify-between">
                <span className="text-[14px] font-semibold text-ink">Due today</span>
                <span className="text-[18px] font-semibold text-ink tabular-nums">
                  {dueToday.toLocaleString()} USD
                </span>
              </div>

              <button
                type="button"
                onClick={() => setStep((prev) => (prev < 4 ? ((prev + 1) as 2 | 3 | 4) : 4))}
                className="w-full h-11 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[14px] font-medium transition-colors"
              >
                Continue with {selectedPlan.name}
              </button>

              <ul className="space-y-1.5 text-[11px] text-ink-muted list-disc pl-4">
                <li>Preview total is {dueToday.toLocaleString()} USD ({yearly ? "yearly" : "monthly"}).</li>
                <li>Student assignment preview — no card fields or real billing are used.</li>
                <li>All core builder and results features are free in the workspace.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {enterpriseOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enterprise-modal-title"
        >
          <div className="w-full max-w-md rounded-modal bg-white border border-borderSubtle p-6 shadow-popover space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="enterprise-modal-title" className="text-[18px] font-semibold text-ink">
                  Enterprise &amp; Talent Plans
                </h2>
                <p className="text-[13px] text-ink-muted mt-1">
                  Plan upgrades and sales inquiries are visual placeholders in this educational
                  project. You can explore every form builder feature directly in your workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnterpriseOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded hover:bg-appBg text-ink-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEnterpriseOpen(false)}
                className="h-9 px-4 rounded-control border border-borderSubtle text-[13px] font-medium text-ink hover:bg-appBg"
              >
                Close
              </button>
              <Link
                href="/workspace"
                className="h-9 px-4 rounded-control bg-[#262027] text-white text-[13px] font-medium inline-flex items-center hover:bg-[#3C323E]"
              >
                Open workspace
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <PublicFooter />
    </div>
  );
}
