"use client";

import React from "react";
import { Calendar, Check, CreditCard, Link2, Mail, Sparkles, Star, X } from "lucide-react";

export function HeroDeviceMockup(): React.ReactElement {
  return (
    <div data-keep-light className="relative rounded-tl-[24px] rounded-tr-[24px] border-[10px] border-b-0 border-[#2F2B30] bg-white shadow-popover overflow-hidden">
      {/* Top browser/builder strip */}
      <div className="h-11 border-b border-borderSubtle bg-white px-4 flex items-center justify-between text-[11px] text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E5E3E8]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E5E3E8]" />
        </div>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-ink border-b-2 border-ink pb-0.5">Create</span>
          <span className="h-1.5 w-9 rounded-full bg-[#EAE8EC]" />
          <span className="h-1.5 w-9 rounded-full bg-[#EAE8EC]" />
          <span className="h-1.5 w-9 rounded-full bg-[#EAE8EC]" />
        </div>
        <span className="h-5 w-10 rounded bg-[#EAE8EC]" />
      </div>

      <div className="grid grid-cols-12 min-h-[340px]">
        {/* Left mini sidebar */}
        <div className="col-span-4 border-r border-borderSubtle bg-[#FAF9FB] p-3 space-y-2.5">
          {[
            { num: "1", color: "bg-[#D9D5DC] text-ink" },
            { num: "2", color: "bg-[#E9D5FF] text-[#4C1D95]" },
            { num: "3", color: "bg-[#BBF7D0] text-[#14532D]" },
            { num: "4", color: "bg-[#FBCFE8] text-[#831843]" },
          ].map((item) => (
            <div key={item.num} className="flex items-center gap-2">
              <span
                className={`h-6 w-8 rounded-[4px] ${item.color} text-[10px] font-semibold inline-flex items-center justify-center shrink-0`}
              >
                {item.num}
              </span>
              <div className="flex-1 space-y-1">
                <div className="h-2 w-4/5 rounded bg-[#E4E1E6]" />
                <div className="h-1.5 w-3/5 rounded bg-[#EEEDEF]" />
              </div>
            </div>
          ))}

          <div className="pt-4 border-t border-borderSubtle space-y-2">
            <div className="flex items-center justify-between">
              <span className="h-2 w-10 rounded bg-[#E4E1E6]" />
              <span className="h-5 w-5 rounded border border-borderSubtle bg-white inline-flex items-center justify-center text-[11px] text-ink-muted">
                +
              </span>
            </div>
            {["A", "B"].map((letter) => (
              <div key={letter} className="flex items-center gap-2">
                <span className="h-5 w-7 rounded-[4px] bg-[#E5E3E8] text-[10px] font-semibold text-ink inline-flex items-center justify-center">
                  {letter}
                </span>
                <div className="h-2 flex-1 rounded bg-[#EEEDEF]" />
              </div>
            ))}
          </div>
        </div>

        {/* Right embedded canvas */}
        <div className="col-span-8 bg-[#F4F3F6] p-4 flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <span className="h-6 w-6 rounded border border-borderSubtle bg-white inline-flex items-center justify-center text-[12px] text-ink">
              +
            </span>
            <span className="h-2 w-16 rounded bg-[#E2DFE5]" />
          </div>

          <div className="flex-1 rounded-[10px] bg-[#214528] text-white p-5 flex flex-col justify-between shadow-card">
            <div className="text-[10px] font-bold tracking-widest uppercase text-white/80">
              BOTANICA LABS
            </div>

            <div className="my-auto space-y-4">
              <p className="font-serif text-[18px] text-center text-white">
                Which product are you looking for?
              </p>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Shampoo", accent: "from-[#F3E8D2] to-[#D9B896]" },
                  { label: "Smoother", accent: "from-[#D8E2DC] to-[#9FB3A7]" },
                  { label: "Serum", accent: "from-[#E8D5C4] to-[#B08968]" },
                  { label: "Mask", accent: "from-[#F4D8DC] to-[#D49AA4]" },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-[6px] border border-white/25 bg-white/10 p-1.5 space-y-1.5"
                  >
                    <div
                      className={`h-14 rounded-[4px] bg-gradient-to-br ${card.accent} flex items-center justify-center`}
                    >
                      <div className="h-8 w-4 rounded-full bg-white/75 shadow-soft" />
                    </div>
                    <p className="text-[9px] text-white/90 truncate">{card.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-1" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DataTypeCardVisual({
  kind,
}: {
  kind: "email" | "rating" | "payment";
}): React.ReactElement {
  if (kind === "email") {
    return (
      <div className="relative pt-5">
        <div className="absolute left-1/2 -translate-x-1/2 top-0 z-10 inline-flex items-center gap-2 rounded-card bg-white px-4 py-2 shadow-popover border border-borderSubtle text-[13px] font-medium text-ink">
          <span className="h-6 w-6 rounded-[6px] bg-[#F3E8FF] text-[#6B21A8] inline-flex items-center justify-center">
            <Mail className="h-3.5 w-3.5" />
          </span>
          Email
        </div>
        <div className="h-56 rounded-card overflow-hidden grid grid-cols-2 border border-borderSubtle shadow-soft">
          <div className="bg-[#7D3624] text-white p-5 flex flex-col justify-between">
            <span className="text-[11px] font-serif italic text-white/90">Bloomed</span>
            <div className="space-y-2.5">
              <p className="font-serif text-[17px] leading-tight">
                Take 15% off your next order
              </p>
              <p className="text-[11px] text-white/70 border-b border-white/30 pb-1">
                name@example.com
              </p>
              <span className="inline-block rounded-full bg-[#E5B8A8] text-[#4C1D13] px-3 py-1 text-[10px] font-semibold">
                Subscribe
              </span>
            </div>
            <div className="h-1" />
          </div>
          <div className="bg-gradient-to-br from-[#F4EFEA] to-[#DFD3C8] relative flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-28 h-28" aria-hidden="true">
              <circle cx="60" cy="60" r="24" fill="#F48FB1" />
              <circle cx="44" cy="48" r="18" fill="#F8BBD0" opacity="0.9" />
              <circle cx="76" cy="48" r="18" fill="#F06292" opacity="0.85" />
              <circle cx="46" cy="72" r="16" fill="#EC407A" opacity="0.8" />
              <circle cx="74" cy="72" r="16" fill="#F48FB1" opacity="0.85" />
              <circle cx="60" cy="60" r="9" fill="#FDE047" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "rating") {
    return (
      <div className="relative pt-5">
        <div className="absolute left-1/2 -translate-x-1/2 top-0 z-10 inline-flex items-center gap-2 rounded-card bg-white px-4 py-2 shadow-popover border border-borderSubtle text-[13px] font-medium text-ink">
          <span className="h-6 w-6 rounded-[6px] bg-[#F3E8FF] text-[#6B21A8] inline-flex items-center justify-center">
            <Star className="h-3.5 w-3.5" />
          </span>
          Rating
        </div>
        <div className="h-56 rounded-card overflow-hidden grid grid-cols-2 border border-borderSubtle shadow-soft">
          <div className="bg-[#564A9E] text-white p-5 flex flex-col justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-white/90">
              ROLL
            </span>
            <div className="space-y-3">
              <p className="text-[17px] font-medium leading-tight">Rate your purchase</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${n <= 3 ? "fill-white text-white" : "text-white/75"}`}
                  />
                ))}
              </div>
            </div>
            <div className="h-1" />
          </div>
          <div className="bg-gradient-to-br from-[#ECE9F7] to-[#D4CCF0] flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-28 h-28" aria-hidden="true">
              <circle cx="38" cy="76" r="18" fill="none" stroke="#312E81" strokeWidth="4" />
              <circle cx="86" cy="76" r="18" fill="none" stroke="#312E81" strokeWidth="4" />
              <path
                d="M38 76 L58 50 L80 50 L86 76 M58 50 L64 76 L38 76"
                fill="none"
                stroke="#818CF8"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-keep-light className="relative pt-5">
      <div className="absolute left-1/2 -translate-x-1/2 top-0 z-10 inline-flex items-center gap-2 rounded-card bg-white px-4 py-2 shadow-popover border border-borderSubtle text-[13px] font-medium text-ink">
        <span className="h-6 w-6 rounded-[6px] bg-[#F3E8FF] text-[#6B21A8] inline-flex items-center justify-center">
          <CreditCard className="h-3.5 w-3.5" />
        </span>
        Payment
      </div>
      <div className="h-56 rounded-card overflow-hidden grid grid-cols-2 border border-borderSubtle shadow-soft">
        <div className="bg-[#F6F1EA] text-[#2F3E2E] p-5 flex flex-col justify-between">
          <span className="text-[10px] font-bold tracking-wider uppercase">ROAST & GRIND</span>
          <div className="space-y-2">
            <p className="text-[14px] font-medium">Order total: $30</p>
            <div className="rounded-[6px] bg-[#E8E6DF] p-2.5 space-y-1.5 border border-[#D4D1C7]">
              <div className="h-2 w-12 rounded bg-[#B8B4A8]" />
              <div className="h-2 w-24 rounded bg-[#C8C4B8]" />
              <div className="flex gap-2">
                <div className="h-2 w-8 rounded bg-[#C8C4B8]" />
                <div className="h-2 w-8 rounded bg-[#C8C4B8]" />
              </div>
            </div>
          </div>
          <div className="h-1" />
        </div>
        <div className="bg-gradient-to-br from-[#5C3D2E] to-[#3B2316] flex items-center justify-center p-4">
          <div className="grid grid-cols-3 gap-1.5 opacity-85">
            {Array.from({ length: 9 }).map((_, idx) => (
              <span
                key={idx}
                className="h-5 w-4 rounded-full bg-[#8D6249] border border-[#3E2417] rotate-12 block"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BuilderPreviewMockup(): React.ReactElement {
  return (
    <div data-keep-light className="relative pt-7 pb-4">
      {/* Floating badges */}
      <div className="absolute left-0 top-0 z-10 flex items-center gap-2">
        <div className="rounded-card bg-white border border-borderSubtle shadow-popover px-4 py-3 text-[12px] font-bold tracking-wider text-ink">
          BOTANICA
        </div>
        <div className="rounded-card bg-white border border-borderSubtle shadow-popover px-3.5 py-2.5 text-[18px] font-serif text-ink">
          Aa
        </div>
      </div>
      <div className="absolute right-4 top-1 z-10 flex items-center gap-1.5">
        <span className="h-9 w-7 rounded-full rounded-tr-none rotate-45 bg-[#214528] shadow-soft border border-white" />
        <span className="h-9 w-7 rounded-full rounded-tr-none rotate-45 bg-[#D8B4F8] shadow-soft border border-white" />
        <span className="h-9 w-7 rounded-full rounded-tr-none rotate-45 bg-[#FAF8F5] shadow-soft border border-borderSubtle" />
      </div>

      <div className="rounded-card overflow-hidden grid grid-cols-2 h-72 border border-borderSubtle shadow-card">
        <div className="bg-[#214528] text-white p-6 flex flex-col justify-center gap-4">
          <p className="font-serif text-[18px]">Rate The Shampoo</p>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="h-5 w-5 text-white/80" />
            ))}
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#DCC6FA] to-[#C2A0F5] flex items-center justify-center p-4">
          <div className="flex items-end gap-3 -rotate-12">
            <div className="h-28 w-12 rounded-xl bg-[#6B3E2E] shadow-popover border border-white/20 flex items-center justify-center text-[9px] text-white/80 font-medium">
              shampoo
            </div>
            <div className="h-24 w-11 rounded-xl bg-[#854D3A] shadow-popover border border-white/20" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function RecallPreviewMockup(): React.ReactElement {
  return (
    <div data-keep-light className="relative pt-10">
      <div className="rounded-card bg-white border border-borderSubtle shadow-popover px-5 py-4 max-w-[260px] mb-[-28px] relative z-10">
        <p className="text-[15px] text-ink leading-relaxed">
          Great,{" "}
          <span className="inline-flex items-center gap-1 rounded bg-[#E0F2FE] text-[#0369A1] px-2 py-0.5 text-[11px] font-medium align-middle">
            Hello, what&apos;s your name?
            <X className="h-3 w-3" />
          </span>{" "}
          Anything else?
        </p>
      </div>

      <div className="ml-8 rounded-card overflow-hidden grid grid-cols-2 h-72 border border-borderSubtle shadow-card">
        <div className="bg-[#214528] text-white p-6 flex flex-col justify-center gap-3">
          <p className="font-serif text-[16px] leading-snug">
            Great, Taylor.
            <br />
            Anything else?
          </p>
          <p className="text-[12px] text-white/60 border-b border-white/30 pb-1">Answer here</p>
          <div>
            <span className="inline-flex items-center rounded bg-[#DFC3FA] px-3 py-1 text-[11px] font-semibold text-[#214528]">
              OK
            </span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#F4EAE3] to-[#DFC8B8] flex items-center justify-center">
          <div className="h-24 w-24 rounded-full bg-gradient-to-b from-[#B4532A] to-[#7C2D12] opacity-85 shadow-soft" />
        </div>
      </div>
    </div>
  );
}

export function TemplatesCalendarMockup(): React.ReactElement {
  return (
    <div data-keep-light className="relative pt-5">
      <div className="absolute right-4 top-0 z-10 inline-flex items-center gap-2 rounded-card bg-white border border-borderSubtle shadow-popover px-4 py-2.5 text-[13px] font-semibold text-ink">
        <span className="h-6 w-6 rounded-full bg-[#006BFF]/10 text-[#006BFF] inline-flex items-center justify-center">
          <Calendar className="h-3.5 w-3.5" />
        </span>
        Calendly
      </div>

      <div className="rounded-card bg-[#214528] text-white p-6 shadow-card space-y-4">
        <span className="text-[10px] font-bold tracking-widest uppercase text-white/75">
          BOTANICA LABS
        </span>

        <div className="grid grid-cols-12 gap-4 items-center py-4">
          <div className="col-span-5 space-y-3">
            <p className="font-serif text-[20px] leading-snug">Book a consultation</p>
            <span className="inline-flex rounded bg-[#DFC3FA] px-4 py-1.5 text-[12px] font-semibold text-[#214528]">
              Submit
            </span>
          </div>

          <div className="col-span-7 rounded-card bg-white text-ink p-4 shadow-popover">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[9px] text-ink-muted mb-2">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px]">
              {Array.from({ length: 28 }).map((_, idx) => {
                const day = idx + 1;
                const active = day === 7;
                const avail = [8, 11, 13, 14, 15, 18, 20, 21, 22, 25, 27, 28, 29].includes(day);
                return (
                  <span
                    key={day}
                    className={`h-6 w-6 rounded-full inline-flex items-center justify-center mx-auto ${
                      active
                        ? "bg-[#214528] text-white font-semibold"
                        : avail
                        ? "bg-[#DCFCE7] text-[#166534] font-medium"
                        : "text-ink-muted"
                    }`}
                  >
                    {day}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShareMockup(): React.ReactElement {
  return (
    <div data-keep-light className="rounded-[18px] bg-gradient-to-br from-[#C084FC] to-[#A855F7] p-6 pb-0 pt-10 relative overflow-hidden shadow-card">
      <div className="mx-auto w-fit mb-[-16px] relative z-10 rounded-card bg-white shadow-popover px-5 py-3 flex items-center gap-2 text-[14px] font-semibold text-ink">
        <Link2 className="h-4 w-4 text-ink" />
        <span>Copy Link</span>
      </div>

      <div className="rounded-t-[12px] bg-white p-5 shadow-popover space-y-4">
        <div className="flex items-center justify-end gap-4 text-[11px] text-ink-muted border-b border-borderSubtle pb-2">
          <span>Create</span>
          <span>Connect</span>
          <span className="font-semibold text-ink border-b-2 border-ink pb-0.5">Share</span>
          <span>Results</span>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-4 space-y-2 text-[10px] text-ink-muted">
            <div className="rounded bg-[#F4F3F6] px-2.5 py-1.5 font-medium text-ink">
              Share the link
            </div>
            <div className="px-2.5 py-1">Embed in an email</div>
            <div className="px-2.5 py-1">Embed in a web page</div>
          </div>

          <div className="col-span-8 space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded border border-borderSubtle bg-[#FAF9FB] px-2.5 py-1 text-[10px] text-ink-muted truncate">
                https://typeform.local/to/workplace
              </div>
              <span className="rounded bg-[#262027] text-white px-2.5 py-1 text-[10px] font-medium">
                Copy
              </span>
            </div>

            <div className="rounded-control border border-borderSubtle p-3.5 space-y-2">
              <p className="text-[12px] font-medium text-ink">Where do you typically work?</p>
              {["A Office", "B Remote", "C Hybrid"].map((opt) => (
                <div
                  key={opt}
                  className="rounded border border-borderSubtle bg-[#FAF9FB] px-2.5 py-1 text-[11px] text-ink"
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResultsMockup(): React.ReactElement {
  return (
    <div data-keep-light className="rounded-[18px] bg-gradient-to-br from-[#C084FC] to-[#A855F7] p-6 pb-0 pt-8 shadow-card">
      <div className="rounded-t-[12px] bg-white p-5 shadow-popover space-y-4">
        <div className="flex items-center justify-between">
          <div className="rounded-card border border-borderSubtle bg-white shadow-soft px-3.5 py-2 inline-flex items-center gap-2 text-[12px] font-semibold text-ink">
            <Sparkles className="h-4 w-4 text-[#A855F7]" />
            AI Optimization Tips
          </div>
          <span className="text-[11px] font-semibold text-ink border-b-2 border-ink pb-0.5">
            Results
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 text-left">
          {[
            { label: "Views", val: "1402" },
            { label: "Starts", val: "1162" },
            { label: "Submissions", val: "240" },
            { label: "Completion rate", val: "27.1%" },
            { label: "Time to complete", val: "03:07" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-[9px] text-ink-muted truncate">{stat.label}</div>
              <div className="text-[15px] font-semibold text-ink">{stat.val}</div>
            </div>
          ))}
        </div>

        <div className="rounded-control border border-borderSubtle p-3 bg-[#FAF9FB]">
          <div className="text-[10px] font-semibold text-ink mb-2">Trends</div>
          <svg viewBox="0 0 280 70" className="w-full h-16" aria-hidden="true">
            <defs>
              <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d="M0 65 L25 58 L50 40 L75 30 L100 38 L125 28 L150 32 L175 18 L200 22 L225 12 L250 35 L280 28 L280 70 L0 70 Z"
              fill="url(#trendGrad)"
            />
            <path
              d="M0 65 L25 58 L50 40 L75 30 L100 38 L125 28 L150 32 L175 18 L200 22 L225 12 L250 35 L280 28"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function BuildPickerMockup(): React.ReactElement {
  return (
    <div data-keep-light className="rounded-[18px] bg-gradient-to-br from-[#C084FC] to-[#A855F7] p-6 pb-0 pt-8 shadow-card">
      <div className="rounded-t-[12px] bg-white p-5 shadow-popover space-y-4">
        <div className="flex items-center justify-end gap-4 text-[11px] text-ink-muted border-b border-borderSubtle pb-2">
          <span className="font-semibold text-ink border-b-2 border-ink pb-0.5">Create</span>
          <span>Connect</span>
          <span>Share</span>
        </div>

        <div className="max-w-[230px] rounded-card border border-borderSubtle bg-white shadow-soft p-3 space-y-2">
          <div className="rounded border border-borderSubtle bg-[#FAF9FB] px-2.5 py-1.5 text-[11px] text-ink-muted">
            Find a question type
          </div>
          <p className="text-[10px] font-semibold text-ink-muted uppercase tracking-wider pt-1">
            Recommended
          </p>
          {[
            { label: "Multiple Choice", bg: "bg-[#F3E8FF] text-[#6B21A8]", active: true },
            { label: "Opinion Scale", bg: "bg-[#FEF3C7] text-[#92400E]", active: false },
            { label: "Email", bg: "bg-[#DBEAFE] text-[#1E40AF]", active: false },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-control px-2.5 py-2 flex items-center gap-2 text-[12px] font-medium ${
                item.active ? "bg-[#F4F3F6] text-ink" : "text-ink-muted"
              }`}
            >
              <span
                className={`h-5 w-5 rounded ${item.bg} inline-flex items-center justify-center text-[10px]`}
              >
                <Check className="h-3 w-3" />
              </span>
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
