"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ExternalLink, Mic, X } from "lucide-react";
import {
  BuildPickerMockup,
  ResultsMockup,
  ShareMockup,
} from "@/components/marketing/LandingMockups";
import { APP_NAME } from "@/lib/constants";

// Order and brand colours as on the reference carousel; the lower row runs in reverse order.
const INTEGRATIONS = [
  { name: "ActiveCampaign", slug: "activecampaign", color: "#004cff" },
  { name: "Calendly", slug: "calendly", color: "#6ab0ff" },
  { name: "CallRail", slug: "callrail", color: "#388aed" },
  { name: "Intercom", slug: "intercom", color: "black" },
  { name: "Klaviyo", slug: "klaviyo", color: "#ef6451" },
  { name: "Slack", slug: "slack", color: "#4a154b" },
  { name: "Stripe", slug: "stripe", color: "#635bff" },
  { name: "Webflow", slug: "webflow", color: "#146ef5" },
  { name: "Zapier", slug: "zapier", color: "#ff4f00" },
];

function IntegrationRow({ reverse = false }: { reverse?: boolean }): React.ReactElement {
  const items = reverse ? [...INTEGRATIONS].reverse() : INTEGRATIONS;
  // Two identical groups so translateX(-50%) loops seamlessly.
  return (
    <div className="overflow-hidden">
      <div className={`tf-int-track ${reverse ? "is-reverse" : ""}`}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex gap-4 pr-4" aria-hidden={copy === 1}>
            {items.map((item) => (
              <div key={`${item.slug}-${copy}`} data-keep-light className="tf-int-item">
                <div className="tf-int-bg" style={{ backgroundColor: item.color }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/marketing/integrations/${item.slug}-dark.svg`} alt={copy === 0 ? item.name : ""} className="tf-int-logo" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/marketing/integrations/${item.slug}-light.svg`} alt="" className="tf-int-logo is-hover" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function IntegrationsMarquee(): React.ReactElement {
  return (
    <section id="integrations" className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <div className="rounded-[24px] bg-[#faf9fb] py-14 overflow-hidden">
        <div className="text-center px-4 space-y-2 mb-10">
          <p className="text-[16px] font-semibold uppercase tracking-widest text-[#8B5CF6]">
            INTEGRATIONS
          </p>
          <h2 className="text-[32px] font-[350] text-ink sm:text-[40px] lg:text-[48px] lg:leading-[52.8px]">
            Integrates with all your essential apps
          </h2>
        </div>

        <div className="tf-int-carousel flex flex-col gap-4">
          <IntegrationRow />
          <IntegrationRow reverse />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 px-4">
          <Link
            href="/signup"
            className="h-11 px-6 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[16px] font-medium inline-flex items-center transition-colors"
          >
            Sign up
          </Link>
          <Link
            href="/workspace"
            className="h-11 px-5 rounded-control border border-[#2A222B] bg-white hover:bg-appBg text-ink text-[16px] font-medium inline-flex items-center transition-colors"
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
      <h2 className="mb-12 text-center font-serif text-[32px] font-[350] text-ink sm:text-[40px] lg:text-[48px] lg:leading-[52.8px]">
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
                  <span className="text-[24px] font-medium leading-[27.6px] text-ink">{step.title}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-ink-muted transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <p className="px-6 pb-6 text-[16px] text-ink-muted leading-relaxed">{step.body}</p>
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
      <h2 className="mb-6 text-[32px] font-[350] text-ink sm:text-[40px] lg:text-[48px] lg:leading-[52.8px]">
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
                  className="w-full py-5 text-left flex items-center justify-between gap-4 text-[20px] leading-[26px] font-medium text-ink hover:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm transition-colors"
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
                  className="pb-6 pr-8 text-[16px] text-ink-muted leading-relaxed"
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

  // The footer's "Cookie settings" link reopens this bar with its settings shown.
  useEffect(() => {
    const reopen = () => {
      setVisible(true);
      setShowSettings(true);
    };
    window.addEventListener("typeform:open-cookie-settings", reopen);
    return () => window.removeEventListener("typeform:open-cookie-settings", reopen);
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
          <p className="text-[16px] text-ink-muted leading-relaxed">
            We use essential local storage for authentication sessions and UI preferences. Please
            accept or manage your cookie settings below.
          </p>
          {showSettings ? (
            <p className="text-[16px] text-ink pt-1">
              Essential session tokens are required for workspace login. Analytics cookies are
              disabled in this educational build.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => accept("all")}
            className="h-10 px-6 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[16px] font-medium transition-colors"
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
            className="text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted py-1"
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
  const [inDom, setInDom] = useState(false);
  const [entered, setEntered] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [teaser, setTeaser] = useState(false);

  // The launcher plays its entrance on load (ask-ty-launcher in globals.css);
  // Ty's opening line pops up above it a few seconds later and goes away once
  // the chat is opened.
  useEffect(() => {
    const bubble = window.setTimeout(() => setTeaser(true), 4000);
    return () => window.clearTimeout(bubble);
  }, []);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  // Mount first, then flip the transition class on the next frame so the panel
  // animates in; on close, keep it mounted until the exit transition finishes.
  useEffect(() => {
    if (open) {
      setTeaser(false);
      setInDom(true);
      const frame = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(frame);
    }
    setEntered(false);
    const timer = window.setTimeout(() => setInDom(false), 200);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || launcherRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {inDom ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label="Ty, AI Sales Agent"
          data-keep-light
          className={`flex h-[min(800px,calc(100vh-7rem))] w-[min(425px,calc(100vw-3rem))] origin-bottom-right flex-col rounded-[12px] font-[family-name:var(--font-inter)] border border-borderSubtle bg-white shadow-[0_8px_40px_rgba(42,34,43,0.16)] transition-all duration-200 ease-out ${
            entered ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
          }`}
        >
          <div className="flex items-start justify-between px-6 pb-5 pt-[26px]">
            <div>
              <p className="text-[16px] font-semibold leading-[20px] text-ink">Ty</p>
              <p className="text-[14px] leading-[18px] text-[#655d67]">AI Sales Agent</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="Close assistant"
              className="-mr-1 inline-flex h-8 w-8 items-center justify-center rounded text-ink transition-colors hover:bg-appBg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex justify-center px-6">
            <button
              type="button"
              className="inline-flex h-[57px] w-[188px] items-center justify-between rounded-full border border-[#e5e1e5] pl-[14px] pr-[20px] transition-colors hover:bg-appBg"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/marketing/ty-avatar.png"
                alt="Ty"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover"
              />
              <span className="inline-flex items-center gap-2"><Mic className="h-4 w-4 text-ink" /><span className="text-[14px] text-ink">Speak with Ty</span></span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pt-[27px]">
            <p className="text-[14px] leading-[22px] text-ink">
              Typeform&apos;s forms can do more than just collect data, they can automate workflows and integrate smoothly with your CRM. What&rsquo;s your main goal with forms today?
            </p>
          </div>

          <div className="px-6 pb-5">
            {showSuggestions ? (
              <div className="mb-6">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <p className="text-[12px] font-semibold text-[#655d67]">Ask me things like:</p>
                  <button
                    type="button"
                    onClick={() => setShowSuggestions(false)}
                    aria-label="Hide suggestions"
                    className="-mr-1 inline-flex h-6 w-6 items-center justify-center rounded text-ink-subtle transition-colors hover:bg-appBg hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-[14px] leading-[24px] text-[#655d67]">
                  How can Typeform help me generate more leads?
                </p>
                <p className="text-[14px] leading-[24px] text-[#655d67]">
                  Can you share examples of how teams use Typeform?
                </p>
              </div>
            ) : null}

            <div className="mb-2 flex flex-wrap gap-1">
              {[
                { label: "Contact enterprise sales", href: "/pricing" },
                { label: "Sign up for free", href: "/signup" },
                { label: "Customer Support", href: "/pricing" },
              ].map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex h-7 items-center rounded-[6px] bg-[#262027] px-[9px] text-[14px] text-white transition-colors hover:bg-[#3C323E]"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            <div className="flex h-[57px] items-center gap-3 rounded-[4px] border border-[#b9b4bc] pl-[18px] pr-4">
              <input
                type="text"
                placeholder="Ask a question"
                aria-label="Ask a question"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#7c7484]"
              />
              <Mic className="h-5 w-5 shrink-0 text-ink" strokeWidth={1.75} />
              <span className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[6px] bg-[#eeecee] text-[#7c7484]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>

            <p className="mt-3 text-center text-[12px] leading-[16.5px] text-[#655d67]">
              By using chat, you agree to the{" "}
              <a
                href="https://www.typeform.com/terms-service/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Terms of Service
                <ExternalLink className="ml-0.5 inline-block h-3 w-3 align-[-1px]" />
              </a>{" "}
              and{" "}
              <a
                href="https://www.typeform.com/privacy-policy/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                Privacy Policy
                <ExternalLink className="ml-0.5 inline-block h-3 w-3 align-[-1px]" />
              </a>
            </p>
          </div>
        </div>
      ) : null}

      {teaser && !open ? (
        <div className="ask-ty-bubble group relative">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-[min(320px,calc(100vw-3rem))] rounded-[16px] bg-white px-[16.5px] py-[9px] text-left font-[family-name:var(--font-inter)] text-[14px] leading-[21.5px] text-ink shadow-[0_0_0_1px_rgba(230,233,236,0.5),0_3px_4px_0_rgba(35,66,72,0.04),0_0_16px_0_rgba(0,0,0,0.04)]"
            aria-label="Open chat with Ty"
          >
            You&apos;ve been exploring our forms page, what&apos;s your main goal with forms? Are you
            looking to streamline data collection, automate workflows, or something else?
          </button>
          {/* Dismiss: shown while the bubble is hovered, centred on its top-right corner,
              white with a neutral grey cross as on the reference. */}
          <button
            type="button"
            onClick={() => setTeaser(false)}
            aria-label="Dismiss message"
            className="absolute -right-[10.5px] -top-[10.5px] inline-flex h-[21px] w-[21px] items-center justify-center rounded-full bg-white text-[#6b7376] opacity-0 shadow-[0_1px_4px_rgba(0,0,0,0.16)] transition-opacity duration-150 hover:text-[#3f4547] focus-visible:opacity-100 group-hover:opacity-100"
          >
            <X className="h-3 w-3" strokeWidth={2} />
          </button>
        </div>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="ask-ty-launcher inline-flex h-12 items-center gap-[11px] rounded-full bg-[#2a222b] pl-[15px] pr-[16.5px] text-[15px] font-medium text-white"
      >
        <svg
          width={27}
          height={15}
          viewBox="0 0 43 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            fill="currentColor"
            d="M0 5.42456C0 1.8517 1.40765 0 3.78009 0C6.15215 0 7.56018 1.8517 7.56018 5.42456V16.2479C7.56018 19.8208 6.15252 21.6725 3.78009 21.6725C1.40765 21.6725 0 19.8208 0 16.2479V5.42456ZM25.4643 0H17.6512C10.6419 0 10.0894 3.027 10.0894 7.06301L10.0802 14.599C10.0802 18.8069 10.6082 21.6725 17.6784 21.6725H25.4643C32.4961 21.6725 33.0128 18.656 33.0128 14.62V7.07352C33.0128 3.027 32.4736 0 25.4643 0Z"
          />
        </svg>
        <span className="ask-ty-label">Ask Ty</span>
      </button>
    </div>
  );
}
