"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from "lucide-react";

export type ToastVariant = "info" | "success" | "error" | "comingSoon";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (title: string, options?: { description?: string; variant?: ToastVariant }) => void;
  comingSoon: (feature?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, options?: { description?: string; variant?: ToastVariant }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const variant = options?.variant ?? "info";
      setToasts((prev) => [...prev.slice(-3), { id, title, description: options?.description, variant }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 3400);
    },
    [dismiss]
  );

  const comingSoon = useCallback(
    (feature?: string) => {
      showToast("Coming Soon", {
        description: feature
          ? `${feature} is a visual preview in this student assignment build.`
          : "This feature is coming soon.",
        variant: "comingSoon",
      });
    },
    [showToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, comingSoon }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const Icon =
            item.variant === "success"
              ? CheckCircle2
              : item.variant === "error"
                ? AlertCircle
                : item.variant === "comingSoon"
                  ? Sparkles
                  : Info;

          const iconColor =
            item.variant === "success"
              ? "text-upgrade"
              : item.variant === "error"
                ? "text-red-600 dark:text-red-400"
                : item.variant === "comingSoon"
                  ? "text-purple-700 dark:text-purple-300"
                  : "text-primary";

          return (
            <div
              key={item.id}
              role="status"
              className="pointer-events-auto flex items-start gap-3 rounded-card border border-borderSubtle bg-surface px-4 py-3 shadow-popover text-[13px] text-ink"
            >
              <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="font-medium leading-snug">{item.title}</p>
                {item.description ? (
                  <p className="text-[12px] text-ink-muted mt-0.5 leading-snug">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="text-ink-subtle hover:text-ink rounded p-0.5 transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
