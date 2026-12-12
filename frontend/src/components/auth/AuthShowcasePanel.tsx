"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, UserPlus, Users } from "lucide-react";

export function GoogleMark(): React.ReactElement {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.46c-.28 1.48-1.12 2.74-2.38 3.58v2.98h3.85c2.25-2.07 3.56-5.13 3.56-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.85-2.98c-1.07.72-2.44 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.28v3.08C3.25 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.25 14.29A7.18 7.18 0 0 1 4.88 12c0-.79.14-1.56.37-2.29V6.63H1.28A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.28 5.37l3.97-3.08Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.74c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.7 1.28 6.63l3.97 3.08C6.2 6.86 8.86 4.74 12 4.74Z"
      />
    </svg>
  );
}

export function MicrosoftMark(): React.ReactElement {
  return (
    <svg width="17" height="17" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

const SLIDES = [
  {
    eyebrow: "Manage your audience",
    title: "Enrich and segment contacts automatically",
    badgeTop: "Enrich contact data",
    badgeMid: "Add new contact",
    badgeSub: "Prospect List",
    cardBrand: "Studio",
    cardPrompt: "Share your email to get a free guide",
    cardEmail: "alex.morgan@example.com",
  },
  {
    eyebrow: "Collect better answers",
    title: "Turn responses into customers",
    badgeTop: "Qualify leads",
    badgeMid: "Route to workspace",
    badgeSub: "Priority Queue",
    cardBrand: "Launch",
    cardPrompt: "Tell us what goal you are focusing on",
    cardEmail: "jordan.lee@example.com",
  },
  {
    eyebrow: "Analyze performance",
    title: "Track completion rates in real time",
    badgeTop: "Export safe CSV",
    badgeMid: "Summary breakdown",
    badgeSub: "Live Insights",
    cardBrand: "Pulse",
    cardPrompt: "How satisfied are you with your workflow?",
    cardEmail: "priya.nair@example.com",
  },
];

export function AuthShowcasePanel({
  variant,
}: {
  variant: "login" | "signup";
}): React.ReactElement {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[slideIdx];

  return (
    <div
      className="relative w-full h-full flex flex-col justify-center items-center px-8 py-12 text-white overflow-hidden select-none"
      style={{
        backgroundColor: "#261C29",
        backgroundImage:
          "radial-gradient(circle at 68% 64%, rgba(128, 72, 168, 0.42) 0%, rgba(38, 28, 41, 0) 62%)",
      }}
    >
      <div className="w-full max-w-[460px] space-y-7">
        {variant === "login" ? (
          <h2 className="text-[22px] font-normal leading-snug text-center text-white/95 max-w-[380px] mx-auto">
            Continue exploring powerful features that make data collection effortless
          </h2>
        ) : null}

        {/* Center Showcase Card */}
        <div className="rounded-[18px] border border-white/15 bg-white/[0.04] p-6 space-y-5 shadow-popover">
          <div className="text-center space-y-1">
            <p className="text-[13px] text-white/75">{slide.eyebrow}</p>
            <h3 className="text-[16px] font-semibold text-white">{slide.title}</h3>
          </div>

          <div className="relative h-[200px] rounded-[12px] border border-white/10 bg-gradient-to-br from-[#34233C] via-[#4A2E58] to-[#231926] p-4 overflow-hidden">
            {/* Floating Contact Chips */}
            <div className="absolute right-4 top-4 rounded-[8px] border border-white/20 bg-[#251A29]/90 px-3 py-1.5 flex items-center gap-2 text-[11px] text-white/90 shadow-card">
              <Sparkles className="h-3.5 w-3.5 text-[#ECCFFA]" />
              <span>{slide.badgeTop}</span>
            </div>

            <div className="absolute right-10 top-14 rounded-[8px] border border-white/20 bg-[#251A29]/95 px-3 py-2 flex items-center gap-2 text-[11px] text-white shadow-card">
              <UserPlus className="h-3.5 w-3.5 text-[#ECCFFA]" />
              <div>
                <p className="font-medium leading-none">{slide.badgeMid}</p>
                <span className="mt-1 inline-block rounded bg-white/15 px-1.5 py-0.5 text-[9px] text-white/80">
                  {slide.badgeSub}
                </span>
              </div>
            </div>

            {/* Embedded Mini Form Card */}
            <div className="absolute left-4 bottom-4 w-[210px] rounded-[10px] border border-white/15 bg-[#3D4B1F]/90 p-3.5 shadow-card space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/75">
                {slide.cardBrand}
              </p>
              <p className="text-[12px] font-medium leading-snug text-white">
                {slide.cardPrompt}
              </p>
              <p className="text-[10px] text-white/75 border-b border-white/30 pb-1 truncate">
                {slide.cardEmail}
              </p>
              <span className="inline-block rounded bg-[#D7E663] px-2.5 py-0.5 text-[10px] font-semibold text-[#232B10]">
                Submit
              </span>
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center justify-center gap-4 text-white/80">
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            aria-label="Previous feature slide"
            className="p-1 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play carousel" : "Pause carousel"}
            className="p-1 hover:text-white transition-colors"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <div className="flex items-center gap-2">
            {SLIDES.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 w-2 rounded-full transition-colors ${
                  idx === slideIdx ? "bg-white" : "bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % SLIDES.length)}
            aria-label="Next feature slide"
            className="p-1 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {variant === "signup" ? (
          <div className="pt-4 text-center space-y-4">
            <p className="text-[12px] text-white/70">Trusted by teams everywhere</p>
            <div className="flex items-center justify-center gap-6 text-white/75 text-[13px] font-semibold tracking-tight">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Northstar
              </span>
              <span>Flowdesk</span>
              <span>Looma</span>
              <span>Verve</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
