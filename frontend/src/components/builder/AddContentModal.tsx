"use client";

import React, { useMemo, useState } from "react";
import { Search, Sparkles, UploadCloud } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  COMING_SOON_QUESTION_ELEMENTS,
  QUESTION_TYPE_LIST,
  type QuestionTypeDefinition,
} from "@/lib/question-registry";
import type { QuestionType } from "@/lib/types";

interface AddContentModalProps {
  open: boolean;
  onClose: () => void;
  onSelectType: (type: QuestionType) => Promise<void>;
}

const GROUPS: Array<QuestionTypeDefinition["group"]> = [
  "Contact info",
  "Choice",
  "Text",
  "Rating & ranking",
  "Other",
];

export function AddContentModal({
  open,
  onClose,
  onSelectType,
}: AddContentModalProps): React.ReactElement {
  const { comingSoon } = useToast();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"elements" | "import" | "ai">("elements");
  const [addingType, setAddingType] = useState<QuestionType | null>(null);

  const normalized = search.trim().toLowerCase();

  const filteredByGroup = useMemo(() => {
    const map: Record<string, QuestionTypeDefinition[]> = {};
    for (const group of GROUPS) {
      const items = QUESTION_TYPE_LIST.filter(
        (item) =>
          item.group === group &&
          (!normalized ||
            item.label.toLowerCase().includes(normalized) ||
            item.description.toLowerCase().includes(normalized))
      );
      if (items.length > 0) {
        map[group] = items;
      }
    }
    return map;
  }, [normalized]);

  const filteredComingSoon = useMemo(() => {
    return COMING_SOON_QUESTION_ELEMENTS.filter(
      (item) => !normalized || item.label.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const handleChoose = async (type: QuestionType) => {
    setAddingType(type);
    try {
      await onSelectType(type);
      setSearch("");
      onClose();
    } finally {
      setAddingType(null);
    }
  };

  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-3xl">
      <div>
        {/* Modal Top Tabs matching screenshot 153101 */}
        <div className="flex items-center gap-2 pb-4 border-b border-borderSubtle pr-8">
          <button
            type="button"
            onClick={() => setActiveTab("elements")}
            className={`px-3 py-1.5 rounded-control text-[13px] font-medium border transition-colors ${
              activeTab === "elements"
                ? "border-ink text-ink bg-surface"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            Add form elements
          </button>
          <button
            type="button"
            onClick={() => comingSoon("Import questions")}
            className="px-3 py-1.5 rounded-control text-[13px] font-medium text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center gap-1.5 transition-colors"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Import questions
          </button>
          <button
            type="button"
            onClick={() => comingSoon("Create with AI")}
            className="px-3 py-1.5 rounded-control text-[13px] font-medium text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Create with AI
          </button>
        </div>

        {/* Search + Grouped Elements */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search form elements"
                aria-label="Search form elements"
                autoFocus
                className="w-full h-9 pl-8 pr-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary/50"
              />
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
                Recommended
              </p>
              <div className="space-y-1.5">
                {(["short_text", "multiple_choice", "email"] as QuestionType[]).map((qType) => {
                  const item = QUESTION_TYPE_LIST.find((q) => q.type === qType);
                  if (!item) return null;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      disabled={addingType !== null}
                      onClick={() => void handleChoose(item.type)}
                      className="w-full rounded-control border border-borderSubtle bg-surface hover:bg-appBg px-2.5 py-2 flex items-center gap-2.5 text-left text-[13px] font-medium text-ink transition-colors"
                    >
                      <span
                        className="h-6 w-6 rounded-[5px] inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: item.badgeBg, color: item.badgeText }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
            {GROUPS.map((group) => {
              const items = filteredByGroup[group] ?? [];
              const showComingSoon = group === "Other" ? filteredComingSoon : [];
              if (items.length === 0 && showComingSoon.length === 0) return null;

              return (
                <div key={group}>
                  <h3 className="text-[12px] font-semibold text-ink mb-2">{group}</h3>
                  <div className="space-y-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const busy = addingType === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          disabled={addingType !== null}
                          onClick={() => void handleChoose(item.type)}
                          className="w-full rounded-control px-2 py-1.5 hover:bg-appBg flex items-center gap-2.5 text-left transition-colors disabled:opacity-60"
                        >
                          <span
                            className="h-6 w-6 rounded-[5px] inline-flex items-center justify-center shrink-0"
                            style={{ backgroundColor: item.badgeBg, color: item.badgeText }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13px] font-medium text-ink">
                              {busy ? `Adding ${item.label}...` : item.label}
                            </span>
                          </span>
                        </button>
                      );
                    })}

                    {showComingSoon.map((extra) => {
                      const Icon = extra.icon;
                      return (
                        <button
                          key={extra.key}
                          type="button"
                          onClick={() => comingSoon(`${extra.label} question type`)}
                          className="w-full rounded-control px-2 py-1.5 hover:bg-appBg flex items-center justify-between gap-2 text-left transition-colors"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-6 w-6 rounded-[5px] inline-flex items-center justify-center shrink-0"
                              style={{ backgroundColor: extra.badgeBg, color: extra.badgeText }}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <span className="text-[13px] font-medium text-ink-muted truncate">
                              {extra.label}
                            </span>
                          </span>
                          <span className="text-[10px] rounded-full border border-emerald-200 bg-emerald-50 dark:border-emerald-800/60 dark:bg-emerald-950/50 px-1.5 py-0.5 text-upgrade font-medium shrink-0">
                            Soon
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {Object.keys(filteredByGroup).length === 0 && filteredComingSoon.length === 0 ? (
              <div className="sm:col-span-2 py-8 text-center text-[13px] text-ink-muted">
                No question types match &ldquo;{search}&rdquo;.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Modal>
  );
}
