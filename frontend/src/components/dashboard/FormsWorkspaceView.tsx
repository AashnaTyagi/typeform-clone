"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BarChart2,
  Blocks,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  LayoutGrid,
  List as ListIcon,
  MoreHorizontal,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { DEMO_CREATOR } from "@/lib/constants";
import type { FormListItem, QuestionType } from "@/lib/types";

export type SortKey = "updated_at" | "created_at" | "title";
export type ViewMode = "list" | "grid";

interface FormsWorkspaceViewProps {
  forms: FormListItem[];
  loading: boolean;
  searchQuery: string;
  onClearSearch: () => void;
  sortBy: SortKey;
  onChangeSort: (sort: SortKey) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  onCreateForm: (starterType?: QuestionType, customTitle?: string) => Promise<void>;
  onRenameForm: (formId: string, newTitle: string) => Promise<void>;
  onDuplicateForm: (formId: string) => Promise<void>;
  onTogglePublish: (form: FormListItem) => Promise<void>;
  onDeleteForm: (formId: string) => Promise<void>;
  onOpenInvite: () => void;
}

const SORT_LABELS: Record<SortKey, string> = {
  created_at: "Date created",
  updated_at: "Last updated",
  title: "Alphabetical",
};

const CARD_SWATCHES = ["#4A77A8", "#5E4F74", "#177767", "#3C323E", "#8A5A44"];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function getSwatchColor(index: number): string {
  return CARD_SWATCHES[index % CARD_SWATCHES.length];
}

export function FormsWorkspaceView({
  forms,
  loading,
  searchQuery,
  onClearSearch,
  sortBy,
  onChangeSort,
  viewMode,
  onChangeViewMode,
  onCreateForm,
  onRenameForm,
  onDuplicateForm,
  onTogglePublish,
  onDeleteForm,
  onOpenInvite,
}: FormsWorkspaceViewProps): React.ReactElement {
  const { showToast, comingSoon } = useToast();
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [dismissedTemplates, setDismissedTemplates] = useState<Record<string, boolean>>({});
  const [renameTarget, setRenameTarget] = useState<FormListItem | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FormListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-workspace-menu]")) {
        setSortMenuOpen(false);
        setOpenRowMenuId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSortMenuOpen(false);
        setOpenRowMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const copyPublicLink = async (slug: string) => {
    const url = `${window.location.origin}/to/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied", { description: url, variant: "success" });
    } catch {
      showToast("Public link ready", { description: url, variant: "info" });
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    setRenaming(true);
    try {
      await onRenameForm(renameTarget.id, renameValue.trim());
      setRenameTarget(null);
    } finally {
      setRenaming(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteForm(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const showQuickCards = !dismissedTemplates.card1 || !dismissedTemplates.card2;

  return (
    <div ref={containerRef} className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
      {/* Workspace Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-borderSubtle">
        <div className="flex items-center gap-3">
          <h1 className="text-[20px] font-semibold text-ink tracking-tight">
            {DEMO_CREATOR.workspaceName}
          </h1>
          <button
            type="button"
            onClick={() => comingSoon("Workspace settings")}
            aria-label="Workspace options"
            className="h-7 w-7 rounded-control text-ink-muted hover:text-ink hover:bg-surface inline-flex items-center justify-center transition-colors"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenInvite}
            className="inline-flex items-center gap-1.5 rounded-control px-2.5 py-1 text-[13px] font-medium text-ink-muted hover:text-ink hover:bg-surface transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Sort dropdown */}
          <div className="relative" data-workspace-menu>
            <button
              type="button"
              onClick={() => setSortMenuOpen((o) => !o)}
              className="h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] font-medium text-ink hover:bg-appBg inline-flex items-center gap-2 shadow-soft transition-colors"
            >
              <Calendar className="h-3.5 w-3.5 text-ink-muted" />
              <span>{SORT_LABELS[sortBy]}</span>
            </button>

            {sortMenuOpen ? (
              <div className="absolute right-0 mt-1.5 w-44 rounded-card border border-borderSubtle bg-surface shadow-popover py-1.5 z-30 text-[13px]">
                {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onChangeSort(key);
                      setSortMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center justify-between"
                  >
                    <span>{SORT_LABELS[key]}</span>
                    {sortBy === key ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* List / Grid Toggle */}
          <div
            role="group"
            aria-label="View mode"
            className="inline-flex rounded-control border border-borderSubtle bg-surface p-0.5 shadow-soft"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={`h-8 px-2.5 rounded-[6px] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                viewMode === "list"
                  ? "bg-appBg text-ink shadow-soft"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <ListIcon className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={`h-8 px-2.5 rounded-[6px] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-appBg text-ink shadow-soft"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* Starter Prompt Cards */}
      {showQuickCards ? (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {!dismissedTemplates.card1 ? (
            <div className="relative rounded-card border border-borderSubtle bg-surface p-4 shadow-soft flex items-start gap-3">
              <div className="h-8 w-8 rounded-control bg-lilac/40 text-purple-800 inline-flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0 pr-5">
                <p className="text-[13px] text-ink leading-snug">
                  Capture incoming team requests, urgency levels, and project goals in one clean
                  intake flow.
                </p>
                <button
                  type="button"
                  onClick={() => onCreateForm("short_text", "Project Request Intake")}
                  className="mt-2.5 inline-flex items-center rounded-control border border-borderSubtle bg-surface px-2.5 py-1 text-[12px] font-medium text-ink hover:bg-appBg transition-colors"
                >
                  Create form
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDismissedTemplates((p) => ({ ...p, card1: true }))}
                aria-label="Dismiss suggestion"
                className="text-ink-subtle hover:text-ink p-1 rounded"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}

          {!dismissedTemplates.card2 ? (
            <div className="relative rounded-card border border-borderSubtle bg-surface p-4 shadow-soft flex items-start gap-3">
              <div className="h-8 w-8 rounded-control bg-lilac/40 text-purple-800 inline-flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0 pr-5">
                <p className="text-[13px] text-ink leading-snug">
                  Collect post-launch feedback, satisfaction ratings, and feature priorities from
                  your users.
                </p>
                <button
                  type="button"
                  onClick={() => onCreateForm("rating", "Quick Feedback Pulse")}
                  className="mt-2.5 inline-flex items-center rounded-control border border-borderSubtle bg-surface px-2.5 py-1 text-[12px] font-medium text-ink hover:bg-appBg transition-colors"
                >
                  Create form
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDismissedTemplates((p) => ({ ...p, card2: true }))}
                aria-label="Dismiss suggestion"
                className="text-ink-subtle hover:text-ink p-1 rounded"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="mt-6 space-y-3" aria-busy="true" aria-label="Loading forms">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-16 rounded-card border border-borderSubtle bg-surface animate-pulse px-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-control bg-borderSubtle" />
                <div className="h-4 w-48 rounded bg-borderSubtle" />
              </div>
              <div className="h-4 w-36 rounded bg-borderSubtle hidden sm:block" />
            </div>
          ))}
        </div>
      ) : forms.length === 0 ? (
        /* Empty State */
        <div className="mt-10 rounded-card border border-dashed border-borderSubtle bg-surface p-10 text-center">
          <div className="mx-auto h-11 w-11 rounded-card bg-appBg text-ink-muted inline-flex items-center justify-center">
            <FileText className="h-5 w-5" />
          </div>
          {searchQuery ? (
            <>
              <h2 className="mt-3 text-[15px] font-semibold text-ink">
                No forms match &ldquo;{searchQuery}&rdquo;
              </h2>
              <p className="mt-1 text-[13px] text-ink-muted">
                Try clearing your search or create a brand new form.
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <Button variant="secondary" size="sm" onClick={onClearSearch}>
                  Clear search
                </Button>
                <Button variant="primary" size="sm" onClick={() => onCreateForm()}>
                  <Plus className="h-3.5 w-3.5" />
                  Create form
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-3 text-[15px] font-semibold text-ink">No forms in this workspace</h2>
              <p className="mt-1 text-[13px] text-ink-muted">
                Build your first one-question-at-a-time form in seconds.
              </p>
              <div className="mt-4">
                <Button variant="primary" size="md" onClick={() => onCreateForm()}>
                  <Plus className="h-4 w-4" />
                  Create form
                </Button>
              </div>
            </>
          )}
        </div>
      ) : viewMode === "list" ? (
        /* List View */
        <div className="mt-6">
          <div className="hidden md:grid grid-cols-[minmax(220px,1fr)_110px_96px_96px_124px_96px_44px] items-center px-4 pb-2 text-[12px] font-medium text-ink-muted">
            <span>Form</span>
            <span>Status</span>
            <span className="text-right">Responses</span>
            <span className="text-right">Completed</span>
            <span className="text-right">Updated</span>
            <span className="text-center">Integrations</span>
            <span className="sr-only">Actions</span>
          </div>

          <div className="space-y-2.5">
            {forms.map((form, idx) => {
              const menuOpen = openRowMenuId === form.id;
              return (
                <div
                  key={form.id}
                  className="rounded-card border border-borderSubtle bg-surface px-4 py-3 shadow-soft hover:border-[#D9D5DC] dark:hover:border-[#443C4F] transition-colors grid grid-cols-1 md:grid-cols-[minmax(220px,1fr)_110px_96px_96px_124px_96px_44px] items-center gap-3 md:gap-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Link
                      href={`/forms/${form.id}/create`}
                      className="h-9 w-9 rounded-control shrink-0 inline-flex items-center justify-center text-white text-[13px] font-semibold shadow-soft"
                      style={{ backgroundColor: getSwatchColor(idx) }}
                      aria-label={`Open ${form.title}`}
                    >
                      {form.title.slice(0, 1).toUpperCase()}
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/forms/${form.id}/create`}
                        className="block text-[14px] font-medium text-ink hover:underline truncate"
                      >
                        {form.title}
                      </Link>
                      <p className="text-[12px] text-ink-muted md:hidden">
                        {form.response_count} responses · {formatDate(form.updated_at)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <Badge variant={form.status === "published" ? "published" : "draft"}>
                      {form.status === "published" ? "Published" : "Draft"}
                    </Badge>
                  </div>

                  <div className="hidden md:block text-right text-[13px] text-ink tabular-nums">
                    {form.response_count > 0 ? form.response_count : "–"}
                  </div>

                  <div className="hidden md:block text-right text-[13px] text-ink tabular-nums">
                    {form.start_count > 0 ? `${Math.round(form.completion_rate)}%` : "–"}
                  </div>

                  <div className="hidden md:block text-right text-[13px] text-ink-muted">
                    {formatDate(form.updated_at)}
                  </div>

                  <div className="hidden md:flex justify-center">
                    <button
                      type="button"
                      onClick={() => comingSoon("Form integrations")}
                      aria-label="Integrations coming soon"
                      className="h-8 w-8 rounded-control border border-borderSubtle text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center transition-colors"
                    >
                      <Blocks className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative flex justify-end" data-workspace-menu>
                    <button
                      type="button"
                      onClick={() => setOpenRowMenuId(menuOpen ? null : form.id)}
                      aria-label={`Actions for ${form.title}`}
                      className="h-8 w-8 rounded-control text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center transition-colors"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {menuOpen ? (
                      <RowActionMenu
                        form={form}
                        onClose={() => setOpenRowMenuId(null)}
                        onRename={() => {
                          setRenameTarget(form);
                          setRenameValue(form.title);
                        }}
                        onDuplicate={() => onDuplicateForm(form.id)}
                        onCopyLink={() => copyPublicLink(form.slug)}
                        onTogglePublish={() => onTogglePublish(form)}
                        onDelete={() => setDeleteTarget(form)}
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {forms.map((form, idx) => {
            const menuOpen = openRowMenuId === form.id;
            return (
              <div
                key={form.id}
                className="rounded-card border border-borderSubtle bg-surface p-5 shadow-soft hover:border-[#D9D5DC] dark:hover:border-[#443C4F] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/forms/${form.id}/create`}
                    className="flex items-start gap-3 min-w-0 group"
                  >
                    <span
                      className="h-10 w-10 rounded-control shrink-0 inline-flex items-center justify-center text-white text-[14px] font-semibold"
                      style={{ backgroundColor: getSwatchColor(idx) }}
                    >
                      {form.title.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-semibold text-ink group-hover:underline truncate">
                        {form.title}
                      </h3>
                      <p className="text-[12px] text-ink-muted mt-0.5">
                        {form.question_count} questions · Updated {formatDate(form.updated_at)}
                      </p>
                    </div>
                  </Link>

                  <div className="relative shrink-0" data-workspace-menu>
                    <button
                      type="button"
                      onClick={() => setOpenRowMenuId(menuOpen ? null : form.id)}
                      aria-label={`Actions for ${form.title}`}
                      className="h-8 w-8 rounded-control text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {menuOpen ? (
                      <RowActionMenu
                        form={form}
                        onClose={() => setOpenRowMenuId(null)}
                        onRename={() => {
                          setRenameTarget(form);
                          setRenameValue(form.title);
                        }}
                        onDuplicate={() => onDuplicateForm(form.id)}
                        onCopyLink={() => copyPublicLink(form.slug)}
                        onTogglePublish={() => onTogglePublish(form)}
                        onDelete={() => setDeleteTarget(form)}
                      />
                    ) : null}
                  </div>
                </div>

                <div className="pt-3 border-t border-borderSubtle flex items-center justify-between text-[12px]">
                  <Badge variant={form.status === "published" ? "published" : "draft"}>
                    {form.status === "published" ? "Published" : "Draft"}
                  </Badge>
                  <div className="flex items-center gap-3 text-ink-muted tabular-nums">
                    <span>{form.response_count} responses</span>
                    <span>
                      {form.start_count > 0 ? `${Math.round(form.completion_rate)}%` : "–"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rename Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename form"
        description="Update the title displayed in your workspace and browser tab."
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <input
            type="text"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
            maxLength={255}
            className="w-full h-10 px-3 rounded-control border border-borderSubtle bg-surface text-[14px] text-ink focus:outline-none focus:border-primary"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={renaming}>
              {renaming ? "Saving..." : "Save title"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this form?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and all ${deleteTarget.response_count} collected responses will be permanently removed.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm} loading={deleting}>
            {deleting ? "Deleting..." : "Delete form"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

interface RowActionMenuProps {
  form: FormListItem;
  onClose: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onCopyLink: () => void;
  onTogglePublish: () => void;
  onDelete: () => void;
}

function RowActionMenu({
  form,
  onClose,
  onRename,
  onDuplicate,
  onCopyLink,
  onTogglePublish,
  onDelete,
}: RowActionMenuProps): React.ReactElement {
  return (
    <div className="absolute right-0 top-9 w-48 rounded-card border border-borderSubtle bg-surface shadow-popover py-1.5 z-40 text-[13px]">
      <Link
        href={`/forms/${form.id}/create`}
        onClick={onClose}
        className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
      >
        <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
        Open builder
      </Link>
      <Link
        href={`/forms/${form.id}/results`}
        onClick={onClose}
        className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
      >
        <BarChart2 className="h-3.5 w-3.5 text-ink-muted" />
        View results
      </Link>
      <button
        type="button"
        onClick={() => {
          onClose();
          onRename();
        }}
        className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
      >
        <Pencil className="h-3.5 w-3.5 text-ink-muted" />
        Rename
      </button>
      <button
        type="button"
        onClick={() => {
          onClose();
          onDuplicate();
        }}
        className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
      >
        <Copy className="h-3.5 w-3.5 text-ink-muted" />
        Duplicate
      </button>
      <button
        type="button"
        onClick={() => {
          onClose();
          onCopyLink();
        }}
        className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
      >
        <Globe className="h-3.5 w-3.5 text-ink-muted" />
        Copy link
      </button>
      <button
        type="button"
        onClick={() => {
          onClose();
          onTogglePublish();
        }}
        className="w-full px-3.5 py-2 text-left text-ink hover:bg-appBg flex items-center gap-2.5"
      >
        <Sparkles className="h-3.5 w-3.5 text-ink-muted" />
        {form.status === "published" ? "Unpublish" : "Publish"}
      </button>
      <div className="my-1 border-t border-borderSubtle" />
      <button
        type="button"
        onClick={() => {
          onClose();
          onDelete();
        }}
        className="w-full px-3.5 py-2 text-left text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Delete
      </button>
    </div>
  );
}
