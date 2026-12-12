"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Download,
  ListChecks,
  PieChart,
  RefreshCw,
} from "lucide-react";
import { useRequireAuth } from "@/components/auth/AuthProvider";
import { BuilderHeader } from "@/components/builder/BuilderHeader";
import { BuilderPreviewModal } from "@/components/builder/BuilderPreviewModal";
import {
  FormPerformanceTab,
  ResponseSummaryTab,
} from "@/components/results/ResultsSummaryViews";
import {
  ResponseDetailModal,
  ResponsesTableTab,
} from "@/components/results/ResponsesTableTab";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { ApiError, api } from "@/lib/api";
import type {
  FormDetail,
  ResponseDetail,
  ResponsesPage,
  ResultsSummary,
} from "@/lib/types";

type ResultsTab = "performance" | "summary" | "responses";

export default function FormResultsPage(): React.ReactElement {
  const params = useParams<{ id: string }>();
  const formId = params.id;
  const { checking } = useRequireAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<FormDetail | null>(null);
  const [summary, setSummary] = useState<ResultsSummary | null>(null);
  const [responsesPage, setResponsesPage] = useState<ResponsesPage | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ResultsTab>("performance");
  const [publishing, setPublishing] = useState<boolean>(false);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);

  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [tableLoading, setTableLoading] = useState<boolean>(false);

  const [selectedDetail, setSelectedDetail] = useState<ResponseDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [formData, summaryData] = await Promise.all([
        api.forms.get(formId),
        api.results.summary(formId),
      ]);
      setForm(formData);
      setSummary(summaryData);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not load form results.";
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  }, [formId]);

  useEffect(() => {
    if (checking) return;
    void loadInitial();
  }, [checking, loadInitial]);

  const loadResponses = useCallback(async () => {
    setTableLoading(true);
    try {
      const data = await api.results.responses(formId, {
        search: debouncedSearch || undefined,
        page,
        page_size: 25,
      });
      setResponsesPage(data);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not load responses.";
      showToast("Failed to load responses", { description: msg, variant: "error" });
    } finally {
      setTableLoading(false);
    }
  }, [debouncedSearch, formId, page, showToast]);

  useEffect(() => {
    if (!checking && !loading && !loadError) {
      void loadResponses();
    }
  }, [checking, loadError, loadResponses, loading]);

  const handleOpenDetail = async (responseId: string) => {
    setDetailLoading(true);
    setSelectedDetail(null);
    try {
      const detail = await api.results.responseDetail(formId, responseId);
      setSelectedDetail(detail);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not load response details.";
      showToast("Error", { description: msg, variant: "error" });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleTitleCommit = async (nextTitle: string) => {
    if (!form) return;
    try {
      const updated = await api.forms.update(form.id, { title: nextTitle });
      setForm(updated);
      showToast("Form renamed", { variant: "success" });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not rename form.";
      showToast("Rename failed", { description: msg, variant: "error" });
    }
  };

  const handlePublish = async () => {
    if (!form) return;
    setPublishing(true);
    try {
      const updated = await api.forms.publish(form.id);
      setForm(updated);
      showToast("Form published", {
        description: `Live at /to/${updated.slug}`,
        variant: "success",
      });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not publish form.";
      showToast("Publish failed", { description: msg, variant: "error" });
    } finally {
      setPublishing(false);
    }
  };

  if (checking || loading) {
    return (
      <div className="min-h-screen bg-appBg flex flex-col">
        <div className="h-14 bg-surface border-b border-borderSubtle animate-pulse" />
        <div className="max-w-5xl w-full mx-auto p-6 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 rounded-card bg-surface border border-borderSubtle animate-pulse" />
            ))}
          </div>
          <div className="h-64 rounded-card bg-surface border border-borderSubtle animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError || !form || !summary) {
    return (
      <div className="min-h-screen bg-appBg flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-card border border-borderSubtle bg-surface p-6 text-center shadow-soft">
          <div className="mx-auto h-10 w-10 rounded-card bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 inline-flex items-center justify-center">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-[16px] font-semibold text-ink">Unable to load results</h1>
          <p className="mt-1 text-[13px] text-ink-muted">{loadError ?? "Form not found."}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 rounded-control border border-borderSubtle px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-appBg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to workspace
            </Link>
            <Button variant="primary" size="sm" onClick={() => void loadInitial()}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    id: ResultsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "performance", label: "Form performance", icon: BarChart3 },
    { id: "summary", label: "Response summary", icon: PieChart },
    { id: "responses", label: `Responses (${summary.submissions})`, icon: ListChecks },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-appBg text-ink">
      <BuilderHeader
        form={form}
        activeTab="results"
        publishing={publishing}
        onTitleCommit={handleTitleCommit}
        onPublish={handlePublish}
        onOpenPreview={() => setPreviewOpen(true)}
      />

      {/* Results Sub-navigation & CSV Export */}
      <div className="bg-surface border-b border-borderSubtle">
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-3 text-[13px] font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-2 flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void api.results.downloadCsv(form.id, form.slug).catch((err) => {
                  const msg = err instanceof ApiError ? err.message : "Could not export CSV.";
                  showToast("Export failed", { description: msg, variant: "error" });
                });
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7">
        {activeTab === "performance" ? (
          <FormPerformanceTab summary={summary} />
        ) : activeTab === "summary" ? (
          <ResponseSummaryTab summary={summary} />
        ) : (
          <ResponsesTableTab
            pageData={responsesPage}
            loading={tableLoading}
            searchQuery={searchInput}
            onSearchChange={setSearchInput}
            onPageChange={setPage}
            onSelectResponse={(rid) => void handleOpenDetail(rid)}
          />
        )}
      </main>

      <ResponseDetailModal
        detail={selectedDetail}
        loading={detailLoading}
        onClose={() => {
          setSelectedDetail(null);
          setDetailLoading(false);
        }}
      />

      <BuilderPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        form={form}
      />
    </div>
  );
}
