"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  GripVertical,
  Keyboard,
  Layers,
  Sparkles,
} from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/marketing/MarketingChrome";
import { QUESTION_TYPE_LIST } from "@/lib/question-registry";

export default function MarketingHomePage(): React.ReactElement {
  return (
    <div className="min-h-screen flex flex-col bg-marketingBg text-ink">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-lilac/45 px-3 py-1 text-[12px] font-medium text-ink">
              <Sparkles className="h-3.5 w-3.5" />
              Conversational forms, one question at a time
            </span>

            <h1 className="font-display text-[42px] sm:text-[54px] font-medium leading-[1.06] tracking-tight text-ink">
              Make forms feel like a conversation, not a chore.
            </h1>

            <p className="text-[16px] sm:text-[17px] text-ink-muted leading-relaxed max-w-lg">
              Design clean, on-brand forms with drag-and-drop simplicity, share a public link in
              seconds, and turn every response into clear analytics.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/workspace"
                className="h-11 px-6 rounded-control bg-primary hover:bg-primary-hover text-white text-[14px] font-semibold inline-flex items-center gap-2 shadow-soft transition-colors"
              >
                <span>Open creator workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/to/event-registration"
                className="h-11 px-5 rounded-control border border-borderSubtle bg-surface hover:bg-appBg text-ink text-[14px] font-medium inline-flex items-center gap-2 transition-colors"
              >
                Try live respondent flow
              </Link>
            </div>
          </div>

          {/* Interactive Sample Card */}
          <div className="lg:col-span-6">
            <div className="rounded-[20px] border border-borderSubtle bg-surface p-6 sm:p-8 shadow-popover space-y-6">
              <div className="flex items-center justify-between text-[12px] text-ink-muted">
                <span className="font-medium">Preview · Product Feedback</span>
                <span className="rounded-pill bg-appBg px-2.5 py-0.5 font-medium text-ink">
                  1 of 6
                </span>
              </div>

              <div className="h-1 w-full rounded-full bg-appBg overflow-hidden">
                <div className="h-full w-1/4 rounded-full bg-primary" />
              </div>

              <div className="space-y-3 py-2">
                <div className="flex items-start gap-2.5">
                  <span className="mt-1 text-[13px] font-semibold text-primary">1 →</span>
                  <div>
                    <h2 className="text-[20px] font-medium text-ink">
                      How satisfied are you with your experience so far?
                    </h2>
                    <p className="text-[13px] text-ink-muted mt-1">
                      Keyboard shortcuts work at every step.
                    </p>
                  </div>
                </div>

                <div className="pl-6 space-y-2 pt-2">
                  {[
                    { key: "A", label: "Smooth and effortless", active: true },
                    { key: "B", label: "Mostly clear, minor friction", active: false },
                    { key: "C", label: "Needs improvement", active: false },
                  ].map((opt) => (
                    <div
                      key={opt.key}
                      className={`rounded-control border px-3.5 py-2.5 flex items-center gap-3 text-[14px] font-medium ${
                        opt.active
                          ? "border-primary bg-primary/5 text-ink"
                          : "border-borderSubtle bg-surface text-ink-muted"
                      }`}
                    >
                      <span
                        className={`h-6 w-6 rounded-[4px] border text-[11px] font-semibold inline-flex items-center justify-center ${
                          opt.active
                            ? "border-primary bg-primary text-white"
                            : "border-borderSubtle text-ink"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1">{opt.label}</span>
                      {opt.active ? <Check className="h-4 w-4 text-primary" /> : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-borderSubtle">
                <Link
                  href="/to/product-feedback"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink hover:underline"
                >
                  Open full interactive form
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span className="text-[11px] text-ink-subtle">Press Enter ↵</span>
              </div>
            </div>
          </div>
        </section>

        {/* Core Feature Highlights */}
        <section id="features" className="border-t border-borderSubtle bg-surface py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-[32px] font-medium text-ink">
                Built for creators and respondents alike
              </h2>
              <p className="text-[15px] text-ink-muted">
                Every stage of the workflow — from drafting questions to exporting clean CSVs —
                stays fast and distraction-free.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  icon: GripVertical,
                  title: "3-column drag-and-drop builder",
                  desc: "Reorder questions with dnd-kit, customize themes and fonts, and preview desktop or mobile layouts before publishing.",
                },
                {
                  icon: Keyboard,
                  title: "One-question-at-a-time flow",
                  desc: "Smooth Framer Motion transitions, keyboard shortcuts, progress tracking, and client + server validation.",
                },
                {
                  icon: BarChart3,
                  title: "Summary charts & CSV export",
                  desc: "Track views, starts, completion rate, per-question breakdowns, individual submissions, and safe CSV exports.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-card border border-borderSubtle bg-marketingBg p-6 space-y-3"
                >
                  <div className="h-10 w-10 rounded-control bg-surface border border-borderSubtle inline-flex items-center justify-center text-ink">
                    <card.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[16px] font-semibold text-ink">{card.title}</h3>
                  <p className="text-[13px] text-ink-muted leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>

            {/* 8 Question Types Strip */}
            <div className="rounded-card border border-borderSubtle bg-marketingBg p-6 space-y-4">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Layers className="h-4 w-4 text-ink-muted" />
                <span>8 supported question types out of the box</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {QUESTION_TYPE_LIST.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.type}
                      className="rounded-control border border-borderSubtle bg-surface px-3 py-2.5 flex items-center gap-2.5"
                    >
                      <span
                        className="h-6 w-6 rounded-[4px] inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: item.badgeBg, color: item.badgeText }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[13px] font-medium text-ink truncate">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
