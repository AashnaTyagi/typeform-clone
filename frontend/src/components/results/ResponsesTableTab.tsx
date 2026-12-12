"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Inbox,
  Search,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatDuration } from "@/components/results/ResultsSummaryViews";
import { api } from "@/lib/api";
import { getQuestionDefinition } from "@/lib/question-registry";
import type { ResponseDetail, ResponsesPage, UploadedFileMeta } from "@/lib/types";

interface ResponsesTableTabProps {
  pageData: ResponsesPage | null;
  loading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onPageChange: (nextPage: number) => void;
  onSelectResponse: (responseId: string) => void;
}

function formatSubmittedAt(iso: string | null): string {
  if (!iso) return "In progress";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function ResponsesTableTab({
  pageData,
  loading,
  searchQuery,
  onSearchChange,
  onPageChange,
  onSelectResponse,
}: ResponsesTableTabProps): React.ReactElement {
  const total = pageData?.total ?? 0;
  const page = pageData?.page ?? 1;
  const pageSize = pageData?.page_size ?? 25;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search responses..."
            aria-label="Search responses"
            className="w-full h-9 pl-9 pr-8 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary/50"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear response search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <p className="text-[12px] text-ink-muted tabular-nums">
          {total} {total === 1 ? "submission" : "submissions"}
        </p>
      </div>

      {loading && !pageData ? (
        <div className="h-64 rounded-card border border-borderSubtle bg-surface animate-pulse" />
      ) : !pageData || pageData.items.length === 0 ? (
        <div className="rounded-card border border-borderSubtle bg-surface p-10 text-center shadow-soft">
          <div className="mx-auto h-10 w-10 rounded-card bg-appBg text-ink-muted inline-flex items-center justify-center">
            <Inbox className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-[15px] font-semibold text-ink">
            {searchQuery ? "No matching responses" : "No submitted responses yet"}
          </h3>
          <p className="mt-1 text-[13px] text-ink-muted">
            {searchQuery
              ? "Try a different search term or clear your filter."
              : "Share your published form link to start collecting submissions."}
          </p>
        </div>
      ) : (
        <div className="rounded-card border border-borderSubtle bg-surface shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-borderSubtle bg-appBg/60 text-[12px] font-medium text-ink-muted">
                  <th className="py-2.5 px-4 whitespace-nowrap">Submitted</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Duration</th>
                  {pageData.columns.map((col) => (
                    <th key={col.question_id} className="py-2.5 px-3 min-w-[160px] max-w-[240px]">
                      <span className="block truncate">
                        {col.title}
                        {col.deleted ? " (Archived)" : ""}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSubtle">
                {pageData.items.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onSelectResponse(row.id)}
                    className="hover:bg-appBg/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap font-medium text-ink">
                      {formatSubmittedAt(row.submitted_at)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-ink-muted tabular-nums">
                      {formatDuration(row.duration_seconds)}
                    </td>
                    {pageData.columns.map((col) => {
                      const val = row.answers[col.question_id] ?? "";
                      return (
                        <td
                          key={col.question_id}
                          className="py-3 px-3 text-ink max-w-[240px]"
                        >
                          <span className="block truncate">{val || "–"}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="px-4 py-2.5 border-t border-borderSubtle flex items-center justify-between text-[12px] text-ink-muted">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function ResponseDetailModal({
  detail,
  loading,
  onClose,
}: {
  detail: ResponseDetail | null;
  loading: boolean;
  onClose: () => void;
}): React.ReactElement {
  return (
    <Modal
      open={Boolean(detail) || loading}
      onClose={onClose}
      title="Response details"
      description={
        detail
          ? `Submitted ${formatSubmittedAt(detail.submitted_at)} · Duration ${formatDuration(
              detail.duration_seconds
            )}`
          : "Loading submission..."
      }
      maxWidthClass="max-w-2xl"
    >
      {loading && !detail ? (
        <div className="space-y-3 py-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-control bg-appBg animate-pulse" />
          ))}
        </div>
      ) : detail ? (
        <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
          <div className="flex items-center gap-4 text-[12px] text-ink-muted pb-2 border-b border-borderSubtle">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Started {formatSubmittedAt(detail.started_at)}
            </span>
            <span className="font-mono text-[11px] truncate">ID: {detail.id}</span>
          </div>

          {detail.answers.map((cell, idx) => {
            const def = getQuestionDefinition(cell.question_type);
            const Icon = def.icon;
            const fileMeta =
              cell.question_type === "file_upload" &&
              cell.raw_value &&
              typeof cell.raw_value === "object" &&
              !Array.isArray(cell.raw_value) &&
              "file_id" in cell.raw_value
                ? (cell.raw_value as UploadedFileMeta)
                : null;

            return (
              <div
                key={cell.question_id}
                className="rounded-control border border-borderSubtle bg-appBg/40 p-3.5 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-[12px] text-ink-muted">
                  <span
                    className="h-5 px-1.5 rounded-[4px] inline-flex items-center gap-1 text-[10px] font-semibold"
                    style={{ backgroundColor: def.badgeBg, color: def.badgeText }}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{idx + 1}</span>
                  </span>
                  <span className="font-medium text-ink">{cell.question_title}</span>
                </div>
                {fileMeta ? (
                  <div className="pl-1 flex items-center justify-between gap-3">
                    <span className="text-[14px] text-ink truncate">{fileMeta.filename}</span>
                    <button
                      type="button"
                      onClick={() =>
                        void api.results.downloadFile(
                          detail.form_id,
                          fileMeta.file_id,
                          fileMeta.filename
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-control border border-borderSubtle bg-surface px-2.5 py-1 text-[12px] font-medium text-ink hover:bg-appBg shrink-0 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                ) : (
                  <p className="text-[14px] text-ink pl-1 whitespace-pre-wrap break-words">
                    {cell.display_value || (
                      <span className="text-ink-subtle italic">No answer provided</span>
                    )}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </Modal>
  );
}
