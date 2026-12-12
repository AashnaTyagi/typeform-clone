"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Monitor, Moon, Sun } from "lucide-react";

export type CreatorThemePreference = "system" | "light" | "dark";
export const CREATOR_THEME_STORAGE_KEY = "typeform_creator_theme";

interface CreatorThemeContextValue {
  preference: CreatorThemePreference;
  resolved: "light" | "dark";
  setPreference: (pref: CreatorThemePreference) => void;
  cyclePreference: () => void;
}

const CreatorThemeContext = createContext<CreatorThemeContextValue | null>(null);

function isCreatorRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return pathname.startsWith("/workspace") || pathname.startsWith("/forms");
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function CreatorThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const pathname = usePathname();
  const [preference, setPreferenceState] = useState<CreatorThemePreference>("system");
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CREATOR_THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setPreferenceState(saved);
      }
    } catch {
      // Ignore storage errors
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemTheme(mq.matches ? "dark" : "light");
    setHydrated(true);
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolved: "light" | "dark" = preference === "system" ? systemTheme : preference;

  useEffect(() => {
    if (!hydrated) return;
    if (isCreatorRoute(pathname)) {
      document.documentElement.dataset.creatorTheme = resolved;
    } else {
      delete document.documentElement.dataset.creatorTheme;
    }
  }, [hydrated, pathname, resolved]);

  const setPreference = useCallback((pref: CreatorThemePreference) => {
    setPreferenceState(pref);
    try {
      window.localStorage.setItem(CREATOR_THEME_STORAGE_KEY, pref);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cyclePreference = useCallback(() => {
    setPreference(
      preference === "system" ? "dark" : preference === "dark" ? "light" : "system"
    );
  }, [preference, setPreference]);

  const value = useMemo(
    () => ({ preference, resolved, setPreference, cyclePreference }),
    [preference, resolved, setPreference, cyclePreference]
  );

  return <CreatorThemeContext.Provider value={value}>{children}</CreatorThemeContext.Provider>;
}

export function useCreatorTheme(): CreatorThemeContextValue {
  const ctx = useContext(CreatorThemeContext);
  if (!ctx) {
    return {
      preference: "system",
      resolved: getSystemTheme(),
      setPreference: () => {},
      cyclePreference: () => {},
    };
  }
  return ctx;
}

export function CreatorThemeToggle(): React.ReactElement {
  const { preference, resolved, cyclePreference } = useCreatorTheme();

  const label =
    preference === "system"
      ? `Theme: System (${resolved})`
      : preference === "dark"
      ? "Theme: Dark"
      : "Theme: Light";

  return (
    <button
      type="button"
      onClick={cyclePreference}
      aria-label={label}
      title={`${label} — click to switch`}
      className="inline-flex items-center justify-center h-8 w-8 rounded-full text-ink-muted hover:text-ink hover:bg-appBg transition-colors"
    >
      {preference === "system" ? (
        <Monitor className="h-4 w-4" />
      ) : resolved === "dark" ? (
        <Moon className="h-4 w-4" />
      ) : (
        <Sun className="h-4 w-4" />
      )}
    </button>
  );
}
