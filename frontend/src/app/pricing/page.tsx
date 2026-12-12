"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/marketing/MarketingChrome";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export default function PricingPage(): React.ReactElement {
  const { comingSoon } = useToast();
  const [yearly, setYearly] = useState<boolean>(true);

  const plans = [
    {
      name: "Basic",
      price: 0,
      desc: "Great for trying out conversational forms and quick surveys.",
      features: [
        "Unlimited forms & 8 question types",
        "One-question-at-a-time respondent flow",
        "Summary charts & CSV export",
      ],
      cta: "Open workspace",
      href: "/workspace",
      highlight: false,
    },
    {
      name: "Plus",
      price: yearly ? 25 : 29,
      desc: "Designed for growing teams collecting regular customer feedback.",
      features: [
        "Custom brand kits & workspace themes",
        "Cross-form insights dashboard",
        "Remove demo footer branding",
      ],
      cta: "Choose Plus",
      href: null,
      highlight: true,
    },
    {
      name: "Business",
      price: yearly ? 83 : 99,
      desc: "Advanced collaboration, webhooks, and workflow automations.",
      features: [
        "Team seats & shared workspaces",
        "Webhooks & CRM contact sync",
        "Logic jumps & conditional branching",
      ],
      cta: "Choose Business",
      href: null,
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-marketingBg text-ink">
      <PublicNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="font-display text-[38px] sm:text-[44px] font-medium text-ink leading-tight">
            Plans for every stage
          </h1>
          <p className="text-[15px] text-ink-muted">
            Pricing and checkout are visual placeholders in this student assignment — all core form
            building and response features are unlocked in the demo workspace.
          </p>

          <div className="pt-2 inline-flex items-center rounded-pill border border-borderSubtle bg-surface p-1">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`px-4 py-1.5 rounded-pill text-[13px] font-medium transition-colors ${
                !yearly ? "bg-primary text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`px-4 py-1.5 rounded-pill text-[13px] font-medium transition-colors ${
                yearly ? "bg-primary text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              Yearly (Save 16%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-card border bg-surface p-6 flex flex-col justify-between gap-6 ${
                plan.highlight
                  ? "border-primary shadow-popover"
                  : "border-borderSubtle shadow-soft"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-semibold text-ink">{plan.name}</h2>
                  {plan.highlight ? (
                    <span className="rounded-pill bg-lilac/60 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                      Popular
                    </span>
                  ) : null}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-[36px] font-semibold text-ink tabular-nums">
                    ${plan.price}
                  </span>
                  <span className="text-[13px] text-ink-muted">/ month</span>
                </div>

                <p className="text-[13px] text-ink-muted">{plan.desc}</p>

                <ul className="space-y-2.5 pt-2 border-t border-borderSubtle">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-[13px] text-ink">
                      <Check className="h-4 w-4 text-upgrade shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.href ? (
                <Link
                  href={plan.href}
                  className="w-full h-10 rounded-control border border-borderSubtle bg-appBg hover:bg-borderSubtle/50 text-[13px] font-semibold text-ink inline-flex items-center justify-center transition-colors"
                >
                  {plan.cta}
                </Link>
              ) : (
                <Button
                  variant={plan.highlight ? "primary" : "secondary"}
                  size="md"
                  className="w-full"
                  onClick={() => comingSoon(`${plan.name} plan checkout`)}
                >
                  {plan.cta}
                </Button>
              )}
            </div>
          ))}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
