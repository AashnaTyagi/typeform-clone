"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  Monitor,
  Palette,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Smartphone,
  Users,
} from "lucide-react";
import { useRequireAuth } from "@/components/auth/AuthProvider";
import { AddContentModal } from "@/components/builder/AddContentModal";
import { BuilderHeader, type SaveState } from "@/components/builder/BuilderHeader";
import { BuilderPreviewModal } from "@/components/builder/BuilderPreviewModal";
import { FormSettingsModal } from "@/components/builder/FormSettingsModal";
import { PagesSidebar, type SelectedBlock } from "@/components/builder/PagesSidebar";
import { QuestionCanvas } from "@/components/builder/QuestionCanvas";
import { RightInspector, type InspectorMode } from "@/components/builder/RightInspector";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { api, ApiError, type UpdateFormPayload, type UpdateQuestionPayload } from "@/lib/api";
import { getQuestionDefinition } from "@/lib/question-registry";
import type {
  FormDetail,
  FormSettingsConfig,
  LogicRule,
  Question,
  QuestionOption,
  QuestionSettings,
  QuestionType,
  ThankYouConfig,
  ThemeConfig,
  WelcomeScreenConfig,
} from "@/lib/types";

export default function FormBuilderPage(): React.ReactElement {
  const params = useParams<{ id: string }>();
  const formId = params.id;
  const { checking } = useRequireAuth();
  const { showToast, comingSoon } = useToast();

  const [form, setForm] = useState<FormDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [publishing, setPublishing] = useState<boolean>(false);

  const [selectedBlock, setSelectedBlock] = useState<SelectedBlock>({ kind: "welcome" });
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>("block");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const [addContentOpen, setAddContentOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);

  // Refs for race-safe debounced autosave
  const formRef = useRef<FormDetail | null>(null);
  formRef.current = form;
  const formTimerRef = useRef<number | null>(null);
  const formSeqRef = useRef<number>(0);
  const pendingFormPatchRef = useRef<UpdateFormPayload>({});
  const questionTimersRef = useRef<Record<string, number>>({});
  const questionSeqRef = useRef<Record<string, number>>({});
  const pendingQuestionPatchesRef = useRef<Record<string, UpdateQuestionPayload>>({});

  const loadForm = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.forms.get(formId);
      setForm(data);
      if (data.questions.length > 0) {
        setSelectedBlock({ kind: "question", id: data.questions[0].id });
      } else {
        setSelectedBlock({ kind: "welcome" });
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Could not load this form from the API.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [formId]);

  useEffect(() => {
    if (checking) return;
    void loadForm();
    const qTimers = questionTimersRef.current;
    return () => {
      if (formTimerRef.current) window.clearTimeout(formTimerRef.current);
      Object.values(qTimers).forEach((t) => window.clearTimeout(t));
    };
  }, [checking, loadForm]);

  const scheduleFormSave = (patch: UpdateFormPayload) => {
    pendingFormPatchRef.current = { ...pendingFormPatchRef.current, ...patch };
    formSeqRef.current += 1;
    const seq = formSeqRef.current;
    setSaveState("saving");

    if (formTimerRef.current) window.clearTimeout(formTimerRef.current);
    formTimerRef.current = window.setTimeout(async () => {
      const payload = pendingFormPatchRef.current;
      pendingFormPatchRef.current = {};
      try {
        const updated = await api.forms.update(formId, payload);
        if (seq === formSeqRef.current) {
          setForm((prev) =>
            prev
              ? {
                  ...prev,
                  has_unpublished_changes: updated.has_unpublished_changes,
                  updated_at: updated.updated_at,
                }
              : updated
          );
          setSaveState("saved");
        }
      } catch (err) {
        setSaveState("error");
        const message = err instanceof ApiError ? err.message : "Failed to save form changes.";
        showToast("Autosave failed", { description: message, variant: "error" });
      }
    }, 450);
  };

  const scheduleQuestionSave = (
    questionId: string,
    patch: {
      title?: string;
      description?: string | null;
      required?: boolean;
      settings?: QuestionSettings;
      logic?: LogicRule[];
      options?: QuestionOption[];
    }
  ) => {
    const existing = pendingQuestionPatchesRef.current[questionId] ?? {};
    const merged: UpdateQuestionPayload = { ...existing };

    if (patch.title !== undefined && patch.title.trim().length > 0) {
      merged.title = patch.title.trim();
    }
    if (patch.description !== undefined) {
      merged.description = patch.description;
    }
    if (patch.required !== undefined) {
      merged.required = patch.required;
    }
    if (patch.settings !== undefined) {
      merged.settings = patch.settings;
    }
    if (patch.logic !== undefined) {
      merged.logic = patch.logic;
    }
    if (patch.options !== undefined) {
      const validOpts = patch.options.filter((o) => o.label.trim().length > 0);
      if (validOpts.length > 0) {
        merged.options = validOpts.map((o) => ({
          id: o.id.startsWith("tmp-") ? undefined : o.id,
          label: o.label.trim(),
        }));
      }
    }

    pendingQuestionPatchesRef.current[questionId] = merged;
    questionSeqRef.current[questionId] = (questionSeqRef.current[questionId] ?? 0) + 1;
    const seq = questionSeqRef.current[questionId];
    setSaveState("saving");

    if (questionTimersRef.current[questionId]) {
      window.clearTimeout(questionTimersRef.current[questionId]);
    }

    questionTimersRef.current[questionId] = window.setTimeout(async () => {
      const payload = pendingQuestionPatchesRef.current[questionId];
      delete pendingQuestionPatchesRef.current[questionId];
      if (!payload || Object.keys(payload).length === 0) {
        setSaveState("saved");
        return;
      }

      try {
        const updated = await api.questions.update(formId, questionId, payload);
        if (seq === questionSeqRef.current[questionId]) {
          setForm((prev) =>
            prev
              ? {
                  ...prev,
                  has_unpublished_changes: prev.status === "published" ? true : prev.has_unpublished_changes,
                  questions: prev.questions.map((q) => (q.id === questionId ? updated : q)),
                }
              : prev
          );
          setSaveState("saved");
        }
      } catch (err) {
        setSaveState("error");
        const message = err instanceof ApiError ? err.message : "Could not save question.";
        showToast("Question save failed", { description: message, variant: "error" });
      }
    }, 450);
  };

  const handleTitleCommit = async (nextTitle: string) => {
    if (!form) return;
    setForm({ ...form, title: nextTitle });
    setSaveState("saving");
    try {
      const updated = await api.forms.update(form.id, { title: nextTitle });
      setForm((prev) =>
        prev
          ? {
              ...prev,
              title: updated.title,
              has_unpublished_changes: updated.has_unpublished_changes,
              updated_at: updated.updated_at,
            }
          : updated
      );
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Could not rename form.";
      showToast("Rename failed", { description: message, variant: "error" });
    }
  };

  const handleUpdateWelcome = (patch: Partial<WelcomeScreenConfig>) => {
    setForm((prev) => {
      if (!prev) return prev;
      const nextWelcome = { ...prev.welcome_screen, ...patch };
      if (nextWelcome.button_text.trim().length > 0) {
        scheduleFormSave({
          welcome_screen: {
            ...nextWelcome,
            button_text: nextWelcome.button_text.trim(),
          },
        });
      }
      return { ...prev, welcome_screen: nextWelcome };
    });
  };

  const handleUpdateThankYou = (patch: Partial<ThankYouConfig>) => {
    setForm((prev) => {
      if (!prev) return prev;
      const nextThankYou = { ...prev.thankyou, ...patch };
      if (
        nextThankYou.title.trim().length > 0 &&
        nextThankYou.button_text.trim().length > 0
      ) {
        scheduleFormSave({
          thankyou: {
            ...nextThankYou,
            title: nextThankYou.title.trim(),
            button_text: nextThankYou.button_text.trim(),
          },
        });
      }
      return { ...prev, thankyou: nextThankYou };
    });
  };

  const handleUpdateTheme = (patch: Partial<ThemeConfig>) => {
    setForm((prev) => {
      if (!prev) return prev;
      const nextTheme = { ...prev.theme, ...patch };
      scheduleFormSave({ theme: nextTheme });
      return { ...prev, theme: nextTheme };
    });
  };

  const handleSaveSettings = async (nextSettings: FormSettingsConfig) => {
    if (!form) return;
    setSaveState("saving");
    try {
      const updated = await api.forms.update(form.id, { settings: nextSettings });
      setForm((prev) =>
        prev
          ? {
              ...prev,
              settings: updated.settings,
              has_unpublished_changes: updated.has_unpublished_changes,
            }
          : updated
      );
      setSaveState("saved");
      showToast("Form settings saved", { variant: "success" });
    } catch (err) {
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Failed to save settings.";
      showToast("Settings error", { description: message, variant: "error" });
      throw err;
    }
  };

  const handleUpdateQuestion = (
    questionId: string,
    patch: {
      title?: string;
      description?: string | null;
      required?: boolean;
      settings?: QuestionSettings;
      logic?: LogicRule[];
      options?: QuestionOption[];
    }
  ) => {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === questionId
            ? {
                ...q,
                ...(patch.title !== undefined ? { title: patch.title } : {}),
                ...(patch.description !== undefined ? { description: patch.description } : {}),
                ...(patch.required !== undefined ? { required: patch.required } : {}),
                ...(patch.settings !== undefined ? { settings: patch.settings } : {}),
                ...(patch.logic !== undefined ? { logic: patch.logic } : {}),
                ...(patch.options !== undefined ? { options: patch.options } : {}),
              }
            : q
        ),
      };
    });
    scheduleQuestionSave(questionId, patch);
  };

  const handleChangeQuestionType = async (questionId: string, nextType: QuestionType) => {
    if (!form) return;
    if (questionTimersRef.current[questionId]) {
      window.clearTimeout(questionTimersRef.current[questionId]);
      delete questionTimersRef.current[questionId];
    }
    delete pendingQuestionPatchesRef.current[questionId];

    setSaveState("saving");
    try {
      const updated = await api.questions.update(form.id, questionId, { type: nextType });
      setForm((prev) =>
        prev
          ? {
              ...prev,
              has_unpublished_changes:
                prev.status === "published" ? true : prev.has_unpublished_changes,
              questions: prev.questions.map((q) => (q.id === questionId ? updated : q)),
            }
          : prev
      );
      setSelectedBlock({ kind: "question", id: updated.id });
      setSaveState("saved");
      if (updated.replaced_question_id) {
        showToast("Question type replaced", {
          description: "Historical answers were preserved on the previous version.",
          variant: "info",
        });
      }
    } catch (err) {
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Could not change question type.";
      showToast("Update failed", { description: message, variant: "error" });
    }
  };

  const handleAddQuestion = async (type: QuestionType) => {
    if (!form) return;
    const def = getQuestionDefinition(type);
    setSaveState("saving");
    try {
      const created = await api.questions.create(form.id, {
        type,
        title: def.defaultTitle,
        settings: def.defaultSettings,
        options: def.defaultOptions?.map((label) => ({ label })),
      });
      setForm((prev) =>
        prev
          ? {
              ...prev,
              has_unpublished_changes:
                prev.status === "published" ? true : prev.has_unpublished_changes,
              questions: [...prev.questions, created],
            }
          : prev
      );
      setSelectedBlock({ kind: "question", id: created.id });
      setInspectorMode("block");
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Could not add question.";
      showToast("Add question failed", { description: message, variant: "error" });
      throw err;
    }
  };

  const handleDuplicateQuestion = async (source: Question) => {
    if (!form) return;
    setSaveState("saving");
    try {
      const created = await api.questions.create(form.id, {
        type: source.type,
        title: `${source.title} (Copy)`.slice(0, 500),
        description: source.description,
        required: source.required,
        position: source.position + 1,
        settings: source.settings,
        options:
          source.options.length > 0
            ? source.options.map((opt) => ({ label: opt.label }))
            : undefined,
      });

      // Reload form so positions stay 100% synced with backend shift
      const refreshed = await api.forms.get(form.id);
      setForm(refreshed);
      setSelectedBlock({ kind: "question", id: created.id });
      setSaveState("saved");
      showToast("Question duplicated", { variant: "success" });
    } catch (err) {
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Could not duplicate question.";
      showToast("Duplicate failed", { description: message, variant: "error" });
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!form) return;
    const prevQuestions = form.questions;
    const removedIdx = prevQuestions.findIndex((q) => q.id === questionId);
    const remaining = prevQuestions
      .filter((q) => q.id !== questionId)
      .map((q, idx) => ({
        ...q,
        position: idx,
        logic: (q.logic ?? []).filter(
          (rule) => rule.target_type !== "question" || rule.target_question_id !== questionId
        ),
      }));

    // Cancel any pending autosave for deleted question
    if (questionTimersRef.current[questionId]) {
      window.clearTimeout(questionTimersRef.current[questionId]);
      delete questionTimersRef.current[questionId];
    }
    delete pendingQuestionPatchesRef.current[questionId];

    setForm({ ...form, questions: remaining });
    if (selectedBlock.kind === "question" && selectedBlock.id === questionId) {
      if (remaining.length > 0) {
        const nextIdx = Math.min(removedIdx, remaining.length - 1);
        setSelectedBlock({ kind: "question", id: remaining[nextIdx].id });
      } else {
        setSelectedBlock({ kind: "welcome" });
      }
    }

    setSaveState("saving");
    try {
      await api.questions.delete(form.id, questionId);
      setSaveState("saved");
    } catch (err) {
      // Rollback on failure
      setForm((curr) => (curr ? { ...curr, questions: prevQuestions } : curr));
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Could not delete question.";
      showToast("Delete failed", { description: message, variant: "error" });
    }
  };

  const handleReorderQuestions = async (nextOrderIds: string[]) => {
    if (!form) return;
    const prevQuestions = form.questions;
    const byId = new Map(prevQuestions.map((q) => [q.id, q]));
    const optimistic = nextOrderIds
      .map((id, idx) => {
        const q = byId.get(id);
        return q ? { ...q, position: idx } : null;
      })
      .filter((q): q is Question => q !== null);

    setForm({ ...form, questions: optimistic });
    setSaveState("saving");
    try {
      const persisted = await api.questions.reorder(form.id, nextOrderIds);
      setForm((curr) =>
        curr
          ? {
              ...curr,
              questions: persisted,
              has_unpublished_changes:
                curr.status === "published" ? true : curr.has_unpublished_changes,
            }
          : curr
      );
      setSaveState("saved");
    } catch (err) {
      // Rollback optimistic reorder
      setForm((curr) => (curr ? { ...curr, questions: prevQuestions } : curr));
      setSaveState("error");
      const message = err instanceof ApiError ? err.message : "Could not reorder questions.";
      showToast("Reorder failed — reverted", { description: message, variant: "error" });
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
      const message = err instanceof ApiError ? err.message : "Could not publish form.";
      showToast("Publish failed", { description: message, variant: "error" });
    } finally {
      setPublishing(false);
    }
  };

  if (checking || loading) {
    return (
      <div className="min-h-screen bg-appBg flex flex-col">
        <div className="h-14 bg-surface border-b border-borderSubtle animate-pulse" />
        <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-[272px_1fr_300px] gap-4">
          <div className="rounded-card bg-surface border border-borderSubtle h-96 animate-pulse" />
          <div className="rounded-card bg-surface border border-borderSubtle h-96 animate-pulse" />
          <div className="rounded-card bg-surface border border-borderSubtle h-96 animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError || !form) {
    return (
      <div className="min-h-screen bg-appBg flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-card border border-borderSubtle bg-surface p-6 text-center shadow-soft">
          <div className="mx-auto h-10 w-10 rounded-card bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 inline-flex items-center justify-center">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-[16px] font-semibold text-ink">Unable to open form builder</h1>
          <p className="mt-1 text-[13px] text-ink-muted">{loadError ?? "Form not found."}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 rounded-control border border-borderSubtle px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-appBg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to workspace
            </Link>
            <Button variant="primary" size="sm" onClick={() => void loadForm()}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-appBg text-ink">
      <BuilderHeader
        form={form}
        activeTab="create"
        saveState={saveState}
        publishing={publishing}
        onTitleCommit={handleTitleCommit}
        onPublish={handlePublish}
        onOpenPreview={() => setPreviewOpen(true)}
      />

      {/* Builder Sub-toolbar matching screenshot 153022 */}
      <div className="h-12 bg-surface border-b border-borderSubtle px-3 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => comingSoon("Universal / Conversational modes")}
            className="hidden md:inline-flex items-center gap-2 rounded-control border border-borderSubtle bg-surface hover:bg-appBg px-2.5 py-1.5 text-[12px] font-medium text-ink shrink-0 transition-colors"
          >
            <span>Universal mode</span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setAddContentOpen(true)}
            className="shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add content
          </Button>

          <button
            type="button"
            onClick={() => setInspectorMode((m) => (m === "design" ? "block" : "design"))}
            className={`h-8 px-2.5 rounded-control text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors ${
              inspectorMode === "design"
                ? "bg-appBg text-ink border border-borderSubtle"
                : "text-ink hover:bg-appBg"
            }`}
          >
            <Palette className="h-3.5 w-3.5 text-ink-muted" />
            <span>Design</span>
          </button>

          <span aria-hidden="true" className="h-4 w-px bg-borderSubtle mx-0.5 shrink-0" />

          <div
            role="group"
            aria-label="Canvas viewport"
            className="inline-flex items-center rounded-control border border-borderSubtle p-0.5 bg-appBg shrink-0"
          >
            <button
              type="button"
              onClick={() => setPreviewDevice("desktop")}
              aria-label="Desktop canvas"
              aria-pressed={previewDevice === "desktop"}
              className={`h-6 px-2 rounded-[5px] inline-flex items-center justify-center transition-colors ${
                previewDevice === "desktop" ? "bg-surface text-ink shadow-soft" : "text-ink-muted"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice("mobile")}
              aria-label="Mobile canvas"
              aria-pressed={previewDevice === "mobile"}
              className={`h-6 px-2 rounded-[5px] inline-flex items-center justify-center transition-colors ${
                previewDevice === "mobile" ? "bg-surface text-ink shadow-soft" : "text-ink-muted"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            aria-label="Interactive preview"
            title="Interactive preview"
            className="h-8 w-8 rounded-control text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <Play className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Form settings"
            title="Form settings"
            className="h-8 px-2.5 rounded-control text-[13px] font-medium text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => comingSoon("Sync responses to contacts")}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-[12px] font-medium text-ink-muted hover:text-ink hover:bg-appBg shrink-0 transition-colors"
        >
          <Users className="h-3.5 w-3.5" />
          <span>Sync to contacts</span>
        </button>
      </div>

      {/* 3-Column Builder Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <PagesSidebar
          questions={form.questions}
          welcomeScreen={form.welcome_screen}
          thankyou={form.thankyou}
          selectedBlock={selectedBlock}
          onSelectBlock={(block) => {
            setSelectedBlock(block);
            setInspectorMode("block");
          }}
          onOpenAddContent={() => setAddContentOpen(true)}
          onReorderQuestions={(ids) => void handleReorderQuestions(ids)}
          onDuplicateQuestion={(q) => void handleDuplicateQuestion(q)}
          onDeleteQuestion={(qid) => void handleDeleteQuestion(qid)}
        />

        <QuestionCanvas
          form={form}
          selectedBlock={selectedBlock}
          previewDevice={previewDevice}
          onUpdateWelcome={handleUpdateWelcome}
          onUpdateThankYou={handleUpdateThankYou}
          onUpdateQuestion={handleUpdateQuestion}
          onOpenAddContent={() => setAddContentOpen(true)}
        />

        <RightInspector
          form={form}
          selectedBlock={selectedBlock}
          mode={inspectorMode}
          onChangeMode={setInspectorMode}
          onUpdateWelcome={handleUpdateWelcome}
          onUpdateThankYou={handleUpdateThankYou}
          onUpdateTheme={handleUpdateTheme}
          onUpdateQuestion={handleUpdateQuestion}
          onChangeQuestionType={handleChangeQuestionType}
        />
      </div>

      <AddContentModal
        open={addContentOpen}
        onClose={() => setAddContentOpen(false)}
        onSelectType={handleAddQuestion}
      />

      <FormSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={form.settings}
        onSave={handleSaveSettings}
      />

      <BuilderPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        form={form}
      />
    </div>
  );
}
