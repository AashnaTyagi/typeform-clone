"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Eye,
  FileText,
  HelpCircle,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import { getInitials, useAuth } from "@/components/auth/AuthProvider";
import { CreatorThemeToggle } from "@/components/theme/ThemeProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { APP_NAME, DEMO_CREATOR } from "@/lib/constants";
import type { FormDetail } from "@/lib/types";

export type BuilderNavTab = "create" | "share" | "results";
export type SaveState = "idle" | "saving" | "saved" | "error";

interface BuilderHeaderProps {
  form: FormDetail;
  activeTab: BuilderNavTab;
  saveState?: SaveState;
  publishing?: boolean;
  onTitleCommit: (nextTitle: string) => Promise<void>;
  onPublish: () => Promise<void>;
  onOpenPreview?: () => void;
}

export function BuilderHeader({
  form,
  activeTab,
  saveState = "idle",
  publishing = false,
  onTitleCommit,
  onPublish,
  onOpenPreview,
}: BuilderHeaderProps): React.ReactElement {
  const { user } = useAuth();
  const displayName = user?.name ?? DEMO_CREATOR.name;
  const displayInitials = getInitials(displayName);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(form.title);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    setTitleDraft(form.title);
  }, [form.title]);

  const commitTitle = async () => {
    setEditingTitle(false);
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setTitleDraft(form.title);
      return;
    }
    if (trimmed !== form.title) {
      await onTitleCommit(trimmed);
    }
  };

  const tabs: Array<{ id: BuilderNavTab; label: string; href: string }> = [
    { id: "create", label: "Create", href: `/forms/${form.id}/create` },
    { id: "share", label: "Share", href: `/forms/${form.id}/share` },
    { id: "results", label: "Results", href: `/forms/${form.id}/results` },
  ];

  const needsRepublish = form.status === "published" && form.has_unpublished_changes;
  const isLiveClean = form.status === "published" && !form.has_unpublished_changes;

  return (
    <header className="h-14 bg-surface border-b border-borderSubtle px-3 sm:px-5 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Left: Breadcrumb + Inline-editable title + Save indicator */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Link
          href="/workspace"
          className="inline-flex items-center gap-1.5 rounded-control px-2 py-1 text-[13px] font-medium text-ink-muted hover:text-ink hover:bg-appBg transition-colors shrink-0"
        >
          <FileText className="h-4 w-4" />
          <span className="hidden sm:inline">Forms</span>
        </Link>

        <ChevronRight className="h-3.5 w-3.5 text-ink-subtle shrink-0" />

        {editingTitle ? (
          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={() => void commitTitle()}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              } else if (e.key === "Escape") {
                setTitleDraft(form.title);
                setEditingTitle(false);
              }
            }}
            autoFocus
            maxLength={255}
            aria-label="Form title"
            className="h-8 px-2 rounded-control border border-primary/50 bg-surface text-[13px] font-medium text-ink focus:outline-none min-w-[140px] max-w-[260px]"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingTitle(true)}
            title="Click to rename form"
            className="px-2 py-1 rounded-control text-[13px] font-medium text-ink hover:bg-appBg truncate max-w-[180px] sm:max-w-[240px] text-left transition-colors"
          >
            {form.title}
          </button>
        )}

        <span
          aria-live="polite"
          className="hidden md:inline-flex items-center gap-1 text-[12px] text-ink-muted ml-1 shrink-0"
        >
          {saveState === "saving" ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Saving...</span>
            </>
          ) : saveState === "saved" ? (
            <>
              <Check className="h-3 w-3 text-upgrade" />
              <span>Saved</span>
            </>
          ) : saveState === "error" ? (
            <span className="text-red-600">Save failed</span>
          ) : null}
        </span>
      </div>

      {/* Center: Create / Share / Results Tabs */}
      <nav aria-label="Form builder sections" className="flex items-center gap-1 h-full shrink-0">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`h-full inline-flex items-center px-3 text-[13px] font-medium border-b-2 transition-colors ${
                active
                  ? "border-ink text-ink"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {/* Right: Status + Preview + Publish + Help + Avatar */}
      <div className="flex items-center justify-end gap-2 flex-1 min-w-0">
        <div className="hidden lg:flex items-center">
          <Badge variant={form.status === "published" ? "published" : "draft"}>
            {needsRepublish
              ? "Unpublished edits"
              : form.status === "published"
                ? "Published"
                : "Draft"}
          </Badge>
        </div>

        {onOpenPreview ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenPreview}
            aria-label="Preview form"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Button>
        ) : null}

        <Button
          variant={isLiveClean ? "secondary" : "primary"}
          size="sm"
          onClick={() => void onPublish()}
          loading={publishing}
        >
          {isLiveClean ? (
            <>
              <Sparkles className="h-3.5 w-3.5 text-upgrade" />
              <span>{publishing ? "Publishing..." : "Published"}</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>
                {publishing
                  ? "Publishing..."
                  : needsRepublish
                    ? "Republish"
                    : "Publish"}
              </span>
            </>
          )}
        </Button>

        <CreatorThemeToggle />

        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="Help and keyboard shortcuts"
          className="hidden sm:inline-flex items-center justify-center h-8 w-8 rounded-full text-ink-muted hover:text-ink hover:bg-appBg transition-colors"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        <span
          title={displayName}
          className="hidden sm:inline-flex h-8 w-8 rounded-full bg-[#C7DDF6] text-[#223957] text-[12px] font-semibold items-center justify-center shrink-0"
        >
          {displayInitials}
        </span>
      </div>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title={`${APP_NAME} Builder Guide & Shortcuts`}
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 text-[13px]">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-ink">Builder workflow</h3>
            <ul className="space-y-1 text-ink-muted list-disc pl-5">
              <li>Drag questions in the left Pages rail to reorder them.</li>
              <li>Edit titles, descriptions, and options directly on the center canvas.</li>
              <li>Use Design in the toolbar to switch colors, fonts, and theme presets.</li>
              <li>Click Publish (or Republish) to push edits to the live /to/slug link.</li>
            </ul>
          </div>

          <div className="border-t border-borderSubtle pt-3 space-y-2">
            <h3 className="font-semibold text-ink">Respondent keyboard shortcuts</h3>
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              {[
                { key: "Enter", desc: "Confirm & go next" },
                { key: "Shift + Enter", desc: "New line in Long Text" },
                { key: "↑ / ↓", desc: "Previous / next question" },
                { key: "A – Z", desc: "Pick Multiple Choice option" },
                { key: "Y / N", desc: "Answer Yes / No" },
                { key: "1 – 9", desc: "Select Rating score" },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between rounded-control border border-borderSubtle bg-appBg px-2.5 py-1.5"
                >
                  <kbd className="font-mono font-semibold text-ink">{row.key}</kbd>
                  <span className="text-ink-muted">{row.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </header>
  );
}
