"use client";

import React from "react";
import Image from "next/image";
import { Check } from "lucide-react";

/* Marketing artwork. Each visual is a flat asset rendered at the same box the
   reference layout gives it, so the page composition is identical. */

type ArtworkProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
};

function Artwork({
  src,
  alt,
  width,
  height,
  className = "",
  priority = false,
}: ArtworkProps): React.ReactElement {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes="(max-width: 1024px) 100vw, 740px"
      className={`h-auto w-full ${className}`}
    />
  );
}

export function HeroDeviceMockup(): React.ReactElement {
  return (
    <Artwork
      src="/marketing/hero-builder.webp"
      alt="Laptop showing the form builder with a live product-choice question"
      width={740}
      height={740}
      priority
    />
  );
}

export function DataTypeCardVisual({
  kind,
}: {
  kind: "email" | "rating" | "payment";
}): React.ReactElement {
  const art = {
    email: { src: "/marketing/blocks/form-1.webp", alt: "Signup form collecting an email address" },
    rating: { src: "/marketing/blocks/form-2.webp", alt: "Feedback form with a star rating" },
    payment: { src: "/marketing/blocks/form-3.webp", alt: "Order form with a payment step" },
  }[kind];

  return <Artwork src={art.src} alt={art.alt} width={451} height={301} />;
}

export function BuilderPreviewMockup(): React.ReactElement {
  return (
    <Artwork
      src="/marketing/blocks/block-1.webp"
      alt="Builder canvas with question types and a live preview"
      width={571}
      height={571}
    />
  );
}

export function RecallPreviewMockup(): React.ReactElement {
  return (
    <Artwork
      src="/marketing/blocks/block-2.webp"
      alt="Customised form recalling an earlier answer"
      width={571}
      height={571}
    />
  );
}

export function TemplatesCalendarMockup(): React.ReactElement {
  return (
    <Artwork
      src="/marketing/blocks/block-3.webp"
      alt="Template gallery for fast form creation"
      width={571}
      height={571}
    />
  );
}

export function ShareMockup(): React.ReactElement {
  return (
    <Artwork
      src="/marketing/blocks/block-brown-1.webp"
      alt="Sharing a form link with collaborators"
      width={571}
      height={473}
    />
  );
}

export function ResultsMockup(): React.ReactElement {
  return (
    <Artwork
      src="/marketing/blocks/block-brown-2.webp"
      alt="Form results connected to other tools"
      width={571}
      height={473}
    />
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
