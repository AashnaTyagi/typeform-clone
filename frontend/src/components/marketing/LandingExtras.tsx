"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, MessageSquare, X } from "lucide-react";
import {
  BuildPickerMockup,
  ResultsMockup,
  ShareMockup,
} from "@/components/marketing/LandingMockups";
import { APP_NAME } from "@/lib/constants";

const INTEGRATION_ROW_1 = [
  { name: "Slack", tag: "Messaging" },
  { name: "Stripe", tag: "Payments" },
  { name: "Webflow", tag: "Websites" },
  { name: "Zapier", tag: "Automation" },
  { name: "ActiveCampaign", tag: "Email" },
  { name: "Calendly", tag: "Scheduling" },
];

const INTEGRATION_ROW_2 = [
  { name: "Klaviyo", tag: "Marketing" },
  { name: "Intercom", tag: "Support" },
  { name: "CallRail", tag: "Analytics" },
  { name: "HubSpot", tag: "CRM" },
  { name: "Google Sheets", tag: "Spreadsheets" },
  { name: "Notion", tag: "Docs" },
];

export function IntegrationsMarquee(): React.ReactElement {
  return (
    <section id="integrations" className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <div className="rounded-[24px] bg-[#F7F7F8] border border-borderSubtle py-14 overflow-hidden">
        <div className="text-center px-4 space-y-2 mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5CF6]">
            INTEGRATIONS
          </p>
          <h2 className="text-[30px] sm:text-[38px] font-medium tracking-tight text-ink">
            Integrates with all your essential apps
          </h2>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden">
            <div className="animate-marquee gap-4 px-2">
              {[...INTEGRATION_ROW_1, ...INTEGRATION_ROW_1].map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="mx-2 h-16 min-w-[180px] rounded-card bg-white border border-borderSubtle shadow-soft px-6 flex items-center justify-center gap-2.5 shrink-0"
                >
                  <span className="h-6 w-6 rounded-md bg-[#262027] text-white text-[11px] font-bold inline-flex items-center justify-center">
                    {item.name.slice(0, 1)}
                  </span>
                  <span className="text-[15px] font-semibold tracking-tight text-ink">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden">
            <div className="animate-marquee-reverse gap-4 px-2">
              {[...INTEGRATION_ROW_2, ...INTEGRATION_ROW_2].map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="mx-2 h-16 min-w-[180px] rounded-card bg-white border border-borderSubtle shadow-soft px-6 flex items-center justify-center gap-2.5 shrink-0"
                >
                  <span className="h-6 w-6 rounded-md bg-[#F4F3F6] text-ink text-[11px] font-bold inline-flex items-center justify-center border border-borderSubtle">
                    {item.name.slice(0, 1)}
                  </span>
                  <span className="text-[15px] font-semibold tracking-tight text-ink">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 px-4">
          <Link
            href="/signup"
            className="h-11 px-6 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[14px] font-medium inline-flex items-center transition-colors"
          >
            Sign up
          </Link>
          <Link
            href="/workspace"
            className="h-11 px-5 rounded-control border border-[#2A222B] bg-white hover:bg-appBg text-ink text-[14px] font-medium inline-flex items-center transition-colors"
          >
            Browse all integrations
          </Link>
        </div>
      </div>
    </section>
  );
}

const BUILD_STEPS = [
  {
    id: "build",
    title: "1. Build",
    body: "Use templates and 8+ core question types to build your form, then customize the look and feel to match your brand.",
  },
  {
    id: "share",
    title: "2. Share",
    body: "Get a link to share your form on social channels, or copy ready-made code to embed it in emails and landing pages.",
  },
  {
    id: "learn",
    title: "3. Learn",
    body: "Track views, starts, completion rates, and export response data to CSV so you can act on every answer.",
  },
] as const;

export function BuildShareLearnSection(): React.ReactElement {
  const [activeStep, setActiveStep] = useState<"build" | "share" | "learn">("build");

  return (
    <section id="build-steps" className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
      <h2 className="font-serif text-[36px] sm:text-[44px] font-normal text-center text-ink tracking-tight mb-12">
        Or create a new form easily
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-3">
          {BUILD_STEPS.map((step) => {
            const isOpen = activeStep === step.id;
            return (
              <div
                key={step.id}
                className={`rounded-card transition-colors ${
                  isOpen ? "bg-[#F7F7F8]" : "bg-transparent hover:bg-[#FAF9FB]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setActiveStep(step.id)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                >
                  <span className="text-[22px] font-medium text-ink">{step.title}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-ink-muted transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <p className="px-6 pb-6 text-[15px] text-ink-muted leading-relaxed">{step.body}</p>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-6">
          {activeStep === "build" ? <BuildPickerMockup /> : null}
          {activeStep === "share" ? <ShareMockup /> : null}
          {activeStep === "learn" ? <ResultsMockup /> : null}
        </div>
      </div>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    id: "what-is",
    question: `What is the ${APP_NAME} online form builder and who is it for?`,
    answer: `${APP_NAME} is a refreshingly different form builder platform. Designed to make forms worth filling out, it pairs human-first conversational flow with flexible themes, live response analytics, and one-click sharing for marketing, product, HR, and student teams.`,
  },
  {
    id: "drag-drop",
    question: "How does the drag-and-drop form builder work?",
    answer:
      "Open the 3-column builder from your workspace, add any of the 8 question types, drag items in the left Pages rail to reorder them, edit titles and validation rules in the canvas, and preview Desktop or Mobile views before publishing.",
  },
  {
    id: "conditional-logic",
    question: "Can I use conditional logic and branching in the online form builder?",
    answer:
      "Yes, conversational forms work best when respondents only see relevant questions. You can organize tailored welcome screens, custom endings, and per-question settings directly from the builder.",
  },
  {
    id: "customizable",
    question: `How customizable are ${APP_NAME} forms in terms of branding and design?`,
    answer:
      "Customize background, text, accent, and button colors, switch between 4 typography options, choose curated theme presets, and personalize welcome and thank-you screens for every form.",
  },
  {
    id: "share-embed",
    question: "How do I share or embed forms built with the online form builder?",
    answer:
      "Once you publish a form, copy its custom /to/your-slug public URL, generate an iframe embed snippet for web pages, or download a QR code and social share links straight from the Share tab.",
  },
];

export function FaqAccordion(): React.ReactElement {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % FAQ_ITEMS.length;
      document.getElementById(`faq-btn-${next}`)?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + FAQ_ITEMS.length) % FAQ_ITEMS.length;
      document.getElementById(`faq-btn-${prev}`)?.focus();
    }
  };

  return (
    <section id="faqs" className="max-w-4xl mx-auto px-4 sm:px-8 py-16">
      <h2 className="text-[28px] sm:text-[32px] font-medium text-ink tracking-tight mb-6">
        Forms FAQs
      </h2>

      <div className="divide-y divide-borderSubtle border-t border-b border-borderSubtle">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${item.id}`;
          return (
            <div key={item.id}>
              <h3>
                <button
                  id={`faq-btn-${idx}`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className="w-full py-5 text-left flex items-center justify-between gap-4 text-[17px] sm:text-[18px] font-medium text-ink hover:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm transition-colors"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-ink-muted transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h3>
              {isOpen ? (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={`faq-btn-${idx}`}
                  className="pb-6 pr-8 text-[15px] text-ink-muted leading-relaxed"
                >
                  {item.answer}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const COOKIE_STORAGE_KEY = "typeform_cookie_consent";

export function CookieConsentBar(): React.ReactElement | null {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const accept = (mode: "all" | "essential") => {
    try {
      window.localStorage.setItem(COOKIE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-borderSubtle shadow-popover px-4 sm:px-8 py-5"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <h2 className="text-[16px] font-semibold text-ink">Cookie consent</h2>
          <p className="text-[13px] text-ink-muted leading-relaxed">
            We use essential local storage for authentication sessions and UI preferences. Please
            accept or manage your cookie settings below.
          </p>
          {showSettings ? (
            <p className="text-[12px] text-ink pt-1">
              Essential session tokens are required for workspace login. Analytics cookies are
              disabled in this educational build.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => accept("all")}
            className="h-10 px-6 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[13px] font-medium transition-colors"
          >
            Accept all cookies
          </button>
          <button
            type="button"
            onClick={() => {
              if (showSettings) {
                accept("essential");
              } else {
                setShowSettings(true);
              }
            }}
            className="text-[12px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted py-1"
          >
            {showSettings ? "Save essential only" : "Cookie settings"}
          </button>
        </div>
      </div>
    </aside>
  );
}

export function FloatingAskWidget(): React.ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open ? (
        <div
          role="dialog"
          aria-label={`Ask ${APP_NAME} assistant`}
          className="w-72 rounded-card border border-borderSubtle bg-white shadow-popover p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-ink">Ask {APP_NAME}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="p-1 rounded hover:bg-appBg text-ink-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-[12px] text-ink-muted leading-relaxed">
            Jump straight to the parts of {APP_NAME} you want to explore:
          </p>
          <div className="space-y-1.5 text-[12px]">
            <Link
              href="/to/product-feedback"
              onClick={() => setOpen(false)}
              className="block rounded-control bg-[#FAF9FB] hover:bg-appBg border border-borderSubtle px-3 py-2 font-medium text-ink"
            >
              Try a live conversational form →
            </Link>
            <Link
              href="/workspace"
              onClick={() => setOpen(false)}
              className="block rounded-control bg-[#FAF9FB] hover:bg-appBg border border-borderSubtle px-3 py-2 font-medium text-ink"
            >
              Open creator workspace →
            </Link>
            <Link
              href="/pricing"
              onClick={() => setOpen(false)}
              className="block rounded-control bg-[#FAF9FB] hover:bg-appBg border border-borderSubtle px-3 py-2 font-medium text-ink"
            >
              Compare plans & quotas →
            </Link>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="h-11 px-4 rounded-full bg-[#262027] hover:bg-[#3C323E] text-white text-[13px] font-medium inline-flex items-center gap-2 shadow-popover transition-colors"
      >
        <MessageSquare className="h-4 w-4" />
        <span>Ask</span>
      </button>
    </div>
  );
}
