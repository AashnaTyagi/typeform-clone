"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useRequireAuth } from "@/components/auth/AuthProvider";
import {
  DashboardSidebar,
  DashboardTabs,
  QuotaBanner,
  type DashboardTab,
} from "@/components/dashboard/DashboardChrome";
import {
  BrandKitModal,
  IntegrationsModal,
  InviteModal,
  PlaceholderTabContent,
} from "@/components/dashboard/DashboardPlaceholders";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import {
  FormsWorkspaceView,
  type SortKey,
  type ViewMode,
} from "@/components/dashboard/FormsWorkspaceView";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { api, ApiError } from "@/lib/api";
import type { FormListItem, QuestionType } from "@/lib/types";

export default function WorkspacePage(): React.ReactElement {
  const router = useRouter();
  const { checking } = useRequireAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<DashboardTab>("forms");
  const [forms, setForms] = useState<FormListItem[]>([]);
  const [totalFormCount, setTotalFormCount] = useState<number>(0);
  const [totalSubmissions, setTotalSubmissions] = useState<number>(0);

  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortKey>("updated_at");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const [quotaDismissed, setQuotaDismissed] = useState<boolean>(false);
  const [integrationsOpen, setIntegrationsOpen] = useState<boolean>(false);
  const [brandKitOpen, setBrandKitOpen] = useState<boolean>(false);
  const [inviteOpen, setInviteOpen] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const fetchForms = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) {
        setLoading(true);
      }
      setLoadError(null);
      try {
        const order = sortBy === "title" ? "asc" : "desc";
        const data = await api.forms.list({
          search: debouncedSearch || undefined,
          sort: sortBy,
          order,
        });
        setForms(data);

        if (!debouncedSearch) {
          setTotalFormCount(data.length);
          setTotalSubmissions(
            data.reduce((sum, item) => sum + item.response_count, 0)
          );
        }
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : "Could not reach the backend API. Make sure FastAPI is running on port 8000.";
        setLoadError(message);
        showToast("Failed to load forms", { description: message, variant: "error" });
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, sortBy, showToast]
  );

  useEffect(() => {
    if (checking) return;
    void fetchForms();
  }, [checking, fetchForms]);

  const handleCreateForm = async (
    starterType?: QuestionType,
    customTitle?: string
  ): Promise<void> => {
    setCreating(true);
    try {
      const created = await api.forms.create({
        title: customTitle,
        starter_type: starterType,
      });
      showToast("Form created", {
        description: `Opening builder for “${created.title}”.`,
        variant: "success",
      });
      router.push(`/forms/${created.id}/create`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not create form.";
      showToast("Create failed", { description: message, variant: "error" });
    } finally {
      setCreating(false);
    }
  };

  const handleRenameForm = async (formId: string, newTitle: string): Promise<void> => {
    try {
      const updated = await api.forms.update(formId, { title: newTitle });
      setForms((prev) =>
        prev.map((item) =>
          item.id === formId
            ? { ...item, title: updated.title, updated_at: updated.updated_at }
            : item
        )
      );
      showToast("Form renamed", {
        description: `Updated title to “${updated.title}”.`,
        variant: "success",
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not rename form.";
      showToast("Rename failed", { description: message, variant: "error" });
      throw err;
    }
  };

  const handleDuplicateForm = async (formId: string): Promise<void> => {
    try {
      const copy = await api.forms.duplicate(formId);
      showToast("Form duplicated", {
        description: `Created “${copy.title}”.`,
        variant: "success",
      });
      await fetchForms({ silent: true });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not duplicate form.";
      showToast("Duplicate failed", { description: message, variant: "error" });
    }
  };

  const handleTogglePublish = async (form: FormListItem): Promise<void> => {
    try {
      const isPublished = form.status === "published";
      const updated = isPublished
        ? await api.forms.unpublish(form.id)
        : await api.forms.publish(form.id);

      setForms((prev) =>
        prev.map((item) =>
          item.id === form.id
            ? {
                ...item,
                status: updated.status,
                published_at: updated.published_at,
                updated_at: updated.updated_at,
              }
            : item
        )
      );
      showToast(isPublished ? "Form unpublished" : "Form published", {
        description: isPublished
          ? `“${updated.title}” is now a draft.`
          : `“${updated.title}” is live at /to/${updated.slug}.`,
        variant: "success",
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not update publish status.";
      showToast("Status update failed", { description: message, variant: "error" });
    }
  };

  const handleDeleteForm = async (formId: string): Promise<void> => {
    try {
      await api.forms.delete(formId);
      showToast("Form deleted", {
        description: "The form and its responses were removed.",
        variant: "success",
      });
      await fetchForms({ silent: true });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not delete form.";
      showToast("Delete failed", { description: message, variant: "error" });
      throw err;
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-appBg flex items-center justify-center text-[13px] text-ink-muted">
        Checking session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-appBg text-ink">
      <DashboardTopBar
        onOpenIntegrations={() => setIntegrationsOpen(true)}
        onOpenBrandKit={() => setBrandKitOpen(true)}
        onOpenInvite={() => setInviteOpen(true)}
      />

      <QuotaBanner
        totalSubmissions={totalSubmissions}
        dismissed={quotaDismissed}
        onDismiss={() => setQuotaDismissed(true)}
      />

      <DashboardTabs activeTab={activeTab} onChangeTab={setActiveTab} />

      <div className="flex-1 flex flex-col lg:flex-row">
        {activeTab === "forms" ? (
          <>
            <DashboardSidebar
              formCount={totalFormCount}
              totalSubmissions={totalSubmissions}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onCreateForm={() => void handleCreateForm()}
              creating={creating}
            />

            <main className="flex-1 min-w-0 flex flex-col">
              {loadError && forms.length === 0 && !loading ? (
                <div className="flex-1 p-6 sm:p-10 flex items-center justify-center">
                  <div className="max-w-md w-full rounded-card border border-borderSubtle bg-surface p-6 text-center shadow-soft">
                    <div className="mx-auto h-10 w-10 rounded-card bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 inline-flex items-center justify-center">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <h2 className="mt-3 text-[15px] font-semibold text-ink">
                      Unable to load workspace forms
                    </h2>
                    <p className="mt-1 text-[13px] text-ink-muted">{loadError}</p>
                    <div className="mt-4">
                      <Button variant="primary" size="sm" onClick={() => void fetchForms()}>
                        <RefreshCw className="h-3.5 w-3.5" />
                        Try again
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <FormsWorkspaceView
                  forms={forms}
                  loading={loading}
                  searchQuery={searchQuery}
                  onClearSearch={() => setSearchQuery("")}
                  sortBy={sortBy}
                  onChangeSort={setSortBy}
                  viewMode={viewMode}
                  onChangeViewMode={setViewMode}
                  onCreateForm={handleCreateForm}
                  onRenameForm={handleRenameForm}
                  onDuplicateForm={handleDuplicateForm}
                  onTogglePublish={handleTogglePublish}
                  onDeleteForm={handleDeleteForm}
                  onOpenInvite={() => setInviteOpen(true)}
                />
              )}
            </main>
          </>
        ) : (
          <main className="flex-1 min-w-0 flex">
            <PlaceholderTabContent tab={activeTab} forms={forms} />
          </main>
        )}
      </div>

      <IntegrationsModal
        open={integrationsOpen}
        onClose={() => setIntegrationsOpen(false)}
      />
      <BrandKitModal
        open={brandKitOpen}
        onClose={() => setBrandKitOpen(false)}
      />
      <InviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </div>
  );
}
