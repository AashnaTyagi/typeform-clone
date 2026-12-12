import React from "react";

interface BadgeProps {
  variant?: "neutral" | "published" | "draft" | "lilac";
  children: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-appBg text-ink-muted border-borderSubtle",
  published: "bg-emerald-50 text-upgrade border-emerald-200",
  draft: "bg-appBg text-ink-muted border-borderSubtle",
  lilac: "bg-lilac/45 text-ink border-lilac",
};

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps): React.ReactElement {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-tight ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
