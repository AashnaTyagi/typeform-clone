"use client";

import React from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  PlayCircle,
  Star,
  TrendingUp,
} from "lucide-react";
import { api } from "@/lib/api";
import { getQuestionDefinition } from "@/lib/question-registry";
import type { QuestionBreakdown, ResultsSummary } from "@/lib/types";

export function formatDuration(seconds: number | null): string {
  if (seconds === null || Number.isNaN(seconds)) return "–";
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s`;
  const mins = Math.floor(rounded / 60);
  const rem = rounded % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

export function FormPerformanceTab({
  summary,
}: {
  summary: ResultsSummary;
}): React.ReactElement {
  const kpis = [
    { label: "Views", value: summary.views.toLocaleString(), icon: Eye },
    { label: "Starts", value: summary.starts.toLocaleString(), icon: PlayCircle },
    { label: "Submissions", value: summary.submissions.toLocaleString(), icon: CheckCircle2 },
    {
      label: "Completion rate",
      value: summary.starts > 0 ? `${summary.completion_rate.toFixed(1)}%` : "0%",
      icon: TrendingUp,
    },
    {
      label: "Time to complete",
      value: formatDuration(summary.average_time_seconds),
      icon: Clock,
    },
  ];

  const maxStage = Math.max(1, summary.views, summary.starts, summary.submissions);
  const funnelSteps = [
    { label: "Viewed form", count: summary.views, color: "#5E4F74" },
    { label: "Started answering", count: summary.starts, color: "#4A77A8" },
    { label: "Submitted", count: summary.submissions, color: "#177767" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="rounded-card border border-borderSubtle bg-surface p-4 shadow-soft"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-[12px] font-medium">{item.label}</span>
              <item.icon className="h-4 w-4" />
            </div>
            <p className="mt-2 text-[24px] font-semibold text-ink tabular-nums tracking-tight">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-card border border-borderSubtle bg-surface p-5 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">Conversion funnel</h2>
            <p className="text-[12px] text-ink-muted">
              Drop-off from initial page view to completed submission.
            </p>
          </div>
          <BarChart3 className="h-4 w-4 text-ink-muted" />
        </div>

        <div className="space-y-3.5">
          {funnelSteps.map((stage) => {
            const widthPct = Math.round((stage.count / maxStage) * 100);
            return (
              <div key={stage.label} className="space-y-1">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink">{stage.label}</span>
                  <span className="text-ink-muted tabular-nums">
                    {stage.count.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-appBg overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${widthPct}%`, backgroundColor: stage.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <QuestionDropoffCard summary={summary} />
    </div>
  );
}

function QuestionDropoffCard({
  summary,
}: {
  summary: ResultsSummary;
}): React.ReactElement {
  const activeQuestions = summary.questions.filter((q) => !q.deleted);
  const denominator = Math.max(
    1,
    summary.starts,
    ...activeQuestions.map((q) => q.answered_count)
  );

  return (
    <section className="rounded-card border border-borderSubtle bg-surface p-5 shadow-soft space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">Question drop-off</h2>
          <p className="text-[12px] text-ink-muted">
            Responses reaching and answering each question (including partial sessions).
          </p>
        </div>
        <span className="text-[12px] text-ink-muted tabular-nums">
          {summary.starts.toLocaleString()} starts
        </span>
      </div>

      {activeQuestions.length === 0 ? (
        <p className="text-[13px] text-ink-muted py-2">
          Add questions to this form to track per-question drop-off.
        </p>
      ) : (
        <div className="space-y-3">
          {activeQuestions.map((q, idx) => {
            const answered = q.answered_count ?? 0;
            const widthPct = Math.round((answered / denominator) * 100);
            const startPct = summary.starts > 0 ? Math.round((answered / summary.starts) * 100) : 0;
            const prevCount = idx === 0 ? summary.starts : activeQuestions[idx - 1].answered_count ?? 0;
            const dropped = prevCount > answered ? prevCount - answered : 0;
            const def = getQuestionDefinition(q.type);

            return (
              <div key={q.question_id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-semibold text-ink-muted tabular-nums shrink-0">
                      Q{idx + 1}
                    </span>
                    <span className="font-medium text-ink truncate">{q.title}</span>
                    <span className="hidden sm:inline text-[11px] text-ink-subtle shrink-0">
                      {def.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[12px] tabular-nums">
                    {dropped > 0 ? (
                      <span className="text-amber-600 dark:text-amber-400">
                        -{dropped} drop-off
                      </span>
                    ) : null}
                    <span className="font-medium text-ink">{answered.toLocaleString()}</span>
                    <span className="text-ink-muted">({startPct}%)</span>
                  </div>
                </div>
                <div className="h-2.5 w-full rounded-full bg-appBg overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300 bg-[#4A77A8]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function ResponseSummaryTab({
  summary,
}: {
  summary: ResultsSummary;
}): React.ReactElement {
  if (summary.questions.length === 0) {
    return (
      <div className="rounded-card border border-borderSubtle bg-surface p-8 text-center shadow-soft">
        <p className="text-[14px] font-medium text-ink">No questions to summarize yet</p>
        <p className="mt-1 text-[13px] text-ink-muted">
          Add questions in the builder to see per-question response charts here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {summary.questions.map((q, idx) => (
        <QuestionBreakdownCard
          key={q.question_id}
          breakdown={q}
          index={idx}
          summaryFormId={summary.form_id}
        />
      ))}
    </div>
  );
}

function QuestionBreakdownCard({
  breakdown,
  index,
  summaryFormId,
}: {
  breakdown: QuestionBreakdown;
  index: number;
  summaryFormId: string;
}): React.ReactElement {
  const def = getQuestionDefinition(breakdown.type);
  const Icon = def.icon;

  return (
    <section className="rounded-card border border-borderSubtle bg-surface p-5 shadow-soft space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="h-6 px-2 rounded-[5px] inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 mt-0.5"
            style={{ backgroundColor: def.badgeBg, color: def.badgeText }}
          >
            <Icon className="h-3 w-3" />
            <span className="tabular-nums">{index + 1}</span>
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-ink leading-snug">
              {breakdown.title}
              {breakdown.deleted ? (
                <span className="ml-2 inline-flex items-center rounded-pill bg-appBg px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                  Archived
                </span>
              ) : null}
            </h3>
            <p className="text-[12px] text-ink-muted mt-0.5">
              {def.label} · {breakdown.total_answers}{" "}
              {breakdown.total_answers === 1 ? "answer" : "answers"}
            </p>
          </div>
        </div>
      </div>

      {breakdown.total_answers === 0 ? (
        <p className="text-[13px] text-ink-muted italic">No answers submitted for this question yet.</p>
      ) : def.resultsMode === "choices" ? (
        <div className="space-y-2.5">
          {(breakdown.stats.options ?? []).map((opt) => (
            <div key={opt.option_id} className="space-y-1">
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="text-ink font-medium truncate">{opt.label}</span>
                <span className="text-ink-muted tabular-nums shrink-0">
                  {opt.count} ({opt.percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-appBg overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, opt.percentage))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : def.resultsMode === "rating" ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[14px]">
            <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
            <span className="font-semibold text-ink tabular-nums">
              {breakdown.stats.average !== null && breakdown.stats.average !== undefined
                ? breakdown.stats.average.toFixed(2)
                : "–"}
            </span>
            <span className="text-ink-muted">
              / {breakdown.stats.rating_max ?? 5} average rating
            </span>
          </div>
          <div className="space-y-2">
            {(breakdown.stats.distribution ?? []).map((item) => (
              <div key={item.score} className="flex items-center gap-3 text-[12px]">
                <span className="w-10 text-ink font-medium tabular-nums shrink-0">
                  {item.score} ★
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-appBg overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${Math.min(100, Math.max(0, item.percentage))}%` }}
                  />
                </div>
                <span className="w-16 text-right text-ink-muted tabular-nums shrink-0">
                  {item.count} ({item.percentage.toFixed(0)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : def.resultsMode === "number" ? (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Minimum", val: breakdown.stats.min },
            { label: "Average", val: breakdown.stats.average },
            { label: "Maximum", val: breakdown.stats.max },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-control border border-borderSubtle bg-appBg/60 p-3"
            >
              <p className="text-[11px] font-medium text-ink-muted">{stat.label}</p>
              <p className="mt-1 text-[18px] font-semibold text-ink tabular-nums">
                {stat.val !== null && stat.val !== undefined ? stat.val : "–"}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-borderSubtle rounded-control border border-borderSubtle">
          {(breakdown.stats.latest_answers ?? []).map((item, i) => (
            <div key={`${item.submitted_at}-${i}`} className="px-3.5 py-2.5 flex items-center justify-between gap-4">
              <p className="text-[13px] text-ink whitespace-pre-wrap break-words">{item.value}</p>
              <div className="flex items-center gap-3 shrink-0">
                {breakdown.type === "file_upload" && item.file_id ? (
                  <button
                    type="button"
                    onClick={() =>
                      void api.results.downloadFile(
                        summaryFormId,
                        item.file_id as string,
                        item.value
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-control border border-borderSubtle bg-surface px-2 py-1 text-[11px] font-medium text-ink hover:bg-appBg transition-colors"
                  >
                    <Download className="h-3 w-3" />
                    Download
                  </button>
                ) : null}
                <span className="text-[11px] text-ink-subtle">
                  {new Date(item.submitted_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
