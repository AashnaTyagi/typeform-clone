"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Blocks,
  ChevronDown,
  HelpCircle,
  LogOut,
  Palette,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { getInitials, useAuth } from "@/components/auth/AuthProvider";
import { TypeFormLogo } from "@/components/brand/TypeFormLogo";
import { HelpModal } from "@/components/dashboard/HelpModal";
import { CreatorThemeToggle } from "@/components/theme/ThemeProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { DEMO_CREATOR } from "@/lib/constants";

interface DashboardTopBarProps {
  onOpenIntegrations: () => void;
  onOpenBrandKit: () => void;
  onOpenInvite: () => void;
}

export function DashboardTopBar({
  onOpenIntegrations,
  onOpenBrandKit,
  onOpenInvite,
}: DashboardTopBarProps): React.ReactElement {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { comingSoon } = useToast();
  const [openMenu, setOpenMenu] = useState<"org" | "help" | "avatar" | null>(null);
  const [helpTopic, setHelpTopic] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const displayName = user?.name ?? DEMO_CREATOR.name;
  const displayEmail = user?.email ?? DEMO_CREATOR.email;
  const displayInitials = getInitials(displayName);
  const orgLabel =
    user?.workspace_name?.trim() || displayEmail.split("@")[0] || DEMO_CREATOR.orgName;
  const orgInitial = orgLabel.slice(0, 1).toUpperCase();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <header
      ref={barRef}
      className="h-14 bg-surface border-b border-borderSubtle px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30"
    >
      {/* Left: Brand mark + Org switcher */}
      <div className="flex items-center gap-3">
        <Link
          href="/workspace"
          className="text-ink hover:opacity-80 transition-opacity"
          aria-label="Go to workspace"
        >
          <TypeFormLogo showWordmark={false} size="md" />
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === "org" ? null : "org"))}
            className="inline-flex items-center gap-2 rounded-control px-2 py-1.5 hover:bg-appBg transition-colors text-[13px] font-medium text-ink"
          >
            <span className="h-6 w-6 rounded-[6px] bg-[#3E6EA6] text-white text-[12px] font-semibold inline-flex items-center justify-center">
              {orgInitial}
            </span>
            <span className="hidden sm:inline">{orgLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
          </button>

          {openMenu === "org" ? (
            <div className="absolute left-0 mt-1.5 w-64 rounded-card border border-borderSubtle bg-surface shadow-popover py-2 z-40 text-[13px]">
              <p className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Organization
              </p>
              {[
                { label: "Admin settings", icon: Settings, tab: "admin" },
                { label: "Org members", icon: Users, tab: "members" },
                { label: "Plan & billing", icon: Blocks, tab: "plan" },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    router.push(`/organization?tab=${item.tab}`);
                  }}
                  className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
                >
                  <item.icon className="h-4 w-4 text-ink-muted" />
                  {item.label}
                </button>
              ))}
              <div className="my-1.5 border-t border-borderSubtle" />
              <p className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                All organizations
              </p>
              <div className="px-3.5 py-2 flex items-center gap-2.5">
                <span className="h-7 w-7 rounded-[6px] bg-[#3E6EA6] text-white text-[12px] font-semibold inline-flex items-center justify-center shrink-0">
                  {orgInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-ink truncate">{orgLabel}</span>
                    <span className="text-[10px] rounded-full border border-borderSubtle px-1.5 py-0.5 text-ink-muted">
                      Owner
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-muted">Free Plan - 1 member</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Right: Integrations, Brand kit, Help, Avatar */}
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={onOpenIntegrations}
          className="inline-flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-[13px] font-medium text-ink hover:bg-appBg transition-colors"
        >
          <Blocks className="h-4 w-4 text-ink-muted" />
          <span className="hidden md:inline">Integrations</span>
        </button>

        <button
          type="button"
          onClick={onOpenBrandKit}
          className="inline-flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-[13px] font-medium text-ink hover:bg-appBg transition-colors"
        >
          <Palette className="h-4 w-4 text-ink-muted" />
          <span className="hidden md:inline">Brand kit</span>
        </button>

        <CreatorThemeToggle />

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === "help" ? null : "help"))}
            aria-label="Help menu"
            className="inline-flex items-center justify-center h-8 w-8 rounded-full text-ink-muted hover:text-ink hover:bg-appBg transition-colors"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {openMenu === "help" ? (
            <div className="absolute right-0 mt-1.5 w-48 rounded-card border border-borderSubtle bg-surface shadow-popover py-1.5 z-40 text-[13px]">
              {["Help center", "Community", "Give Feedback", "Support"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setHelpTopic(item);
                  }}
                  className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === "avatar" ? null : "avatar"))}
            aria-label="Creator account menu"
            className="h-8 px-2 rounded-full bg-[#C7DDF6] text-[#223957] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:ring-2 hover:ring-primary/20 transition-all"
          >
            <span>{displayInitials}</span>
            <span className="hidden sm:inline max-w-[110px] truncate">{displayName}</span>
          </button>

          {openMenu === "avatar" ? (
            <div className="absolute right-0 mt-1.5 w-60 rounded-card border border-borderSubtle bg-surface shadow-popover py-2 z-40 text-[13px]">
              <div className="px-3.5 py-2 flex items-center gap-2.5 border-b border-borderSubtle">
                <span className="h-8 w-8 rounded-full bg-[#C7DDF6] text-[#223957] text-[12px] font-semibold inline-flex items-center justify-center shrink-0">
                  {displayInitials}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink truncate">{displayName}</p>
                  <p className="text-[12px] text-ink-muted truncate">{displayEmail}</p>
                </div>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    comingSoon("Account settings");
                  }}
                  className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg"
                >
                  Account settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenIntegrations();
                  }}
                  className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg"
                >
                  Apps & Integrations
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenInvite();
                  }}
                  className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2"
                >
                  <UserPlus className="h-3.5 w-3.5 text-ink-muted" />
                  Refer friends, get rewards
                </button>
              </div>

              <div className="border-t border-borderSubtle pt-1">
                <Link
                  href="/"
                  onClick={() => setOpenMenu(null)}
                  className="block w-full px-3.5 py-2 text-left text-ink hover:bg-appBg"
                >
                  Homepage
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    logout();
                    router.push("/login");
                  }}
                  className="flex w-full px-3.5 py-2 text-left text-red-700 dark:text-red-400 hover:bg-appBg items-center gap-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log out
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <HelpModal topic={helpTopic} onClose={() => setHelpTopic(null)} />
    </header>
  );
}
