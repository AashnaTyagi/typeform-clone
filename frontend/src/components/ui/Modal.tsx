"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  maxWidthClass = "max-w-md",
  children,
}: ModalProps): React.ReactElement | null {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 dark:bg-black/65 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Modal"}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full ${maxWidthClass} rounded-modal border border-borderSubtle bg-surface shadow-popover p-6`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-control p-1.5 text-ink-muted hover:bg-appBg hover:text-ink transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {title ? <h2 className="text-[17px] font-semibold text-ink pr-8">{title}</h2> : null}
        {description ? (
          <p className="mt-1 text-[13px] text-ink-muted">{description}</p>
        ) : null}

        <div className={title || description ? "mt-4" : ""}>{children}</div>
      </div>
    </div>
  );
}
