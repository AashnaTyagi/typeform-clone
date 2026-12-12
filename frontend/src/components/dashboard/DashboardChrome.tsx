"use client";

import React from "react";
import Link from "next/link";
import {
  FileText,
  Folder,
  MessageSquare,
  Plus,
  Search,
  Send,
  Sparkles,
  Users,
  Workflow,
  BarChart3,
  Globe,
  Compass,
  Tag,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { DEMO_CREATOR } from "@/lib/constants";

export type DashboardTab =
  | "forms"
  | "contacts"
  | "automations"
  | "insights"
  | "pages"
  | "research";

interface QuotaBannerProps {
  totalSubmissions: number;
  dismissed: boolean;
  onDismiss: () => void;
}

export function QuotaBanner({
  totalSubmissions,
  dismissed,
  onDismiss,
}: QuotaBannerProps): React.ReactElement | null {
  if (dismissed) return null;
  const pct = Math.min(100, Math.round((totalSubmissions / DEMO_CREATOR.monthlyLimit) * 100));

  return (
    <div className="bg-surface px-4 sm:px-6 pt-3">
      <div className="rounded-control border border-[#CBE7DF] bg-surface px-4 py-2 flex items-center justify-between gap-3 text-[13px]">
        <div className="flex items-center gap-2.5 flex-wrap justify-center flex-1">
          <Tag className="h-4 w-4 text-upgrade shrink-0" />
          <span className="text-ink">
            {totalSubmissions > 0 ? (
              <>
                You&apos;ve used <strong>{pct}%</strong> of your Free plan&apos;s{" "}
                {DEMO_CREATOR.monthlyLimit} responses a month.
              </>
            ) : (
              <>
                You can collect <strong>{DEMO_CREATOR.monthlyLimit} form responses</strong> this month
                for free.
              </>
            )}
          </span>
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center rounded-control bg-primary px-3 py-1 text-[12px] font-medium text-white hover:bg-primary-hover transition-colors"
          >
            Get more responses
          </Link>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss quota banner"
          className="text-ink-muted hover:text-ink p-1 rounded transition-colors shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

interface DashboardTabsProps {
  activeTab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
}

const TAB_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  hasBadge?: boolean;
}> = [
  { id: "forms", label: "Forms", icon: FileText },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "automations", label: "Automations", icon: Workflow },
  { id: "insights", label: "Insights", icon: BarChart3, hasBadge: true },
  { id: "pages", label: "Pages", icon: Globe },
  { id: "research", label: "Research Flow", icon: Compass },
];

export function DashboardTabs({
  activeTab,
  onChangeTab,
}: DashboardTabsProps): React.ReactElement {
  return (
    <nav
      aria-label="Workspace sections"
      className="px-4 sm:px-6 pt-3 border-b border-borderSubtle bg-surface flex items-center gap-1 overflow-x-auto"
    >
      {TAB_ITEMS.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <React.Fragment key={tab.id}>
            {tab.id === "research" ? (
              <span aria-hidden="true" className="h-4 w-px bg-borderSubtle mx-1 shrink-0" />
            ) : null}
            <button
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-3 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors rounded-t-control ${
                active
                  ? "text-ink border-b-2 border-ink"
                  : "text-ink-muted hover:text-ink hover:bg-appBg/60"
              }`}
            >
              <tab.icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.hasBadge ? (
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-upgrade/40 text-upgrade">
                  <Sparkles className="h-2.5 w-2.5" />
                </span>
              ) : null}
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
}

interface DashboardSidebarProps {
  formCount: number;
  totalSubmissions: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateForm: () => void;
  creating: boolean;
}

export function DashboardSidebar({
  formCount,
  totalSubmissions,
  searchQuery,
  onSearchChange,
  onCreateForm,
  creating,
}: DashboardSidebarProps): React.ReactElement {
  const { comingSoon } = useToast();
  const [aiPrompt, setAiPrompt] = React.useState("");
  const meterPct = Math.min(100, Math.round((totalSubmissions / DEMO_CREATOR.monthlyLimit) * 100));

  return (
    <aside className="w-full lg:w-[250px] shrink-0 border-b lg:border-b-0 lg:border-r border-borderSubtle bg-surface flex flex-col justify-between">
      <div className="p-4 space-y-4">
        <Button
          variant="primary"
          size="md"
          onClick={onCreateForm}
          loading={creating}
          className="w-full"
        >
          <Plus className="h-4 w-4" />
          <span>{creating ? "Creating..." : "Create form"}</span>
        </Button>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search forms..."
            aria-label="Search forms"
            className="w-full h-9 pl-8 pr-3 rounded-control border border-borderSubtle bg-appBg/70 text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary/40 focus:bg-surface transition-colors"
          />
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink">
              <Folder className="h-4 w-4 text-ink-muted" />
              Workspaces
            </span>
            <button
              type="button"
              onClick={() => comingSoon("Multiple workspaces")}
              aria-label="New workspace"
              className="h-6 w-6 rounded-control border border-borderSubtle inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-appBg transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="px-2 py-1 text-[11px] font-semibold text-ink-muted uppercase tracking-wide">
            Private
          </p>
          <button
            type="button"
            className="w-full flex items-center justify-between rounded-control bg-appBg px-2.5 py-2 text-[13px] font-medium text-ink"
          >
            <span className="truncate">{DEMO_CREATOR.workspaceName}</span>
            <span className="text-[12px] text-ink-muted tabular-nums">{formCount}</span>
          </button>

          <p className="px-2 pt-3 pb-1 text-[11px] font-semibold text-ink-muted uppercase tracking-wide">
            Shared
          </p>
          <p className="px-2.5 py-1 text-[12px] text-ink-subtle">No workspaces yet</p>
        </div>
      </div>

      <div className="p-4 border-t border-borderSubtle space-y-3">
        <div>
          <p className="text-[12px] font-medium text-ink">Responses collected</p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-borderSubtle overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${meterPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[12px] text-ink-muted tabular-nums">
            <strong className="text-ink">{totalSubmissions}</strong> / {DEMO_CREATOR.monthlyLimit}
          </p>
          <Link
            href="/pricing"
            className="mt-2 inline-flex items-center justify-center rounded-control border border-borderSubtle bg-surface px-2.5 py-1.5 text-[12px] font-medium text-ink hover:bg-appBg transition-colors"
          >
            Increase response limit
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            comingSoon("AI form assistant");
            setAiPrompt("");
          }}
          className="rounded-card border border-lilac bg-surface p-2 flex items-center gap-2 shadow-soft"
        >
          <MessageSquare className="h-4 w-4 text-purple-600 shrink-0" />
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Ask TypeForm AI"
            aria-label="Ask TypeForm AI"
            className="flex-1 min-w-0 text-[12px] bg-transparent text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send prompt"
            className="p-1 text-ink-muted hover:text-ink rounded transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </aside>
  );
}
