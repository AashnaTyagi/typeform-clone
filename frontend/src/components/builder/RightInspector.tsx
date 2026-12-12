"use client";

import React from "react";
import {
  ChevronDown,
  ChevronUp,
  GitBranch,
  Image as ImageIcon,
  Palette,
  Plus,
  Sliders,
  X,
} from "lucide-react";
import type { SelectedBlock } from "@/components/builder/PagesSidebar";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/ToastProvider";
import { QUESTION_TYPE_LIST, getQuestionDefinition } from "@/lib/question-registry";
import { moveListItem } from "@/lib/respondent";
import { FONT_OPTIONS, THEME_PRESETS } from "@/lib/theme";
import type {
  FontFamilyOption,
  FormDetail,
  LogicOperator,
  LogicRule,
  Question,
  QuestionOption,
  QuestionSettings,
  QuestionType,
  ThankYouConfig,
  ThemeConfig,
  WelcomeScreenConfig,
} from "@/lib/types";

export type InspectorMode = "block" | "design";

interface RightInspectorProps {
  form: FormDetail;
  selectedBlock: SelectedBlock;
  mode: InspectorMode;
  onChangeMode: (mode: InspectorMode) => void;
  onUpdateWelcome: (patch: Partial<WelcomeScreenConfig>) => void;
  onUpdateThankYou: (patch: Partial<ThankYouConfig>) => void;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  onUpdateQuestion: (
    questionId: string,
    patch: {
      required?: boolean;
      settings?: QuestionSettings;
      logic?: LogicRule[];
      options?: QuestionOption[];
    }
  ) => void;
  onChangeQuestionType: (questionId: string, nextType: QuestionType) => Promise<void>;
}

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function RightInspector({
  form,
  selectedBlock,
  mode,
  onChangeMode,
  onUpdateWelcome,
  onUpdateThankYou,
  onUpdateTheme,
  onUpdateQuestion,
  onChangeQuestionType,
}: RightInspectorProps): React.ReactElement {
  const { comingSoon } = useToast();
  const selectedQuestion =
    selectedBlock.kind === "question"
      ? form.questions.find((q) => q.id === selectedBlock.id) ?? null
      : null;

  return (
    <aside className="w-full lg:w-[300px] shrink-0 bg-surface border-t lg:border-t-0 lg:border-l border-borderSubtle flex flex-col lg:h-[calc(100vh-105px)] lg:overflow-y-auto">
      {/* Top Switcher: Block vs Design */}
      <div className="p-3 border-b border-borderSubtle flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChangeMode("block")}
          className={`flex-1 h-8 rounded-control text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
            mode === "block"
              ? "bg-appBg text-ink border border-borderSubtle"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>
            {selectedBlock.kind === "welcome"
              ? "Welcome"
              : selectedBlock.kind === "ending"
                ? "Ending"
                : "Question"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeMode("design")}
          className={`flex-1 h-8 rounded-control text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
            mode === "design"
              ? "bg-appBg text-ink border border-borderSubtle"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          <span>Design</span>
        </button>
      </div>

      {mode === "design" ? (
        <DesignInspector theme={form.theme} onUpdateTheme={onUpdateTheme} />
      ) : selectedBlock.kind === "welcome" ? (
        <div className="p-4 space-y-5">
          <div>
            <p className="text-[12px] font-semibold text-ink mb-3">Welcome Screen</p>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-[13px] text-ink">Enable welcome screen</span>
              <Toggle
                checked={form.welcome_screen.enabled}
                onChange={(checked) => onUpdateWelcome({ enabled: checked })}
                label="Enable welcome screen"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="welcome-btn-text" className="text-[12px] font-medium text-ink">
                Button text
              </label>
              <span className="text-[11px] text-ink-subtle tabular-nums">
                {form.welcome_screen.button_text.length}/40
              </span>
            </div>
            <input
              id="welcome-btn-text"
              type="text"
              maxLength={40}
              value={form.welcome_screen.button_text}
              onChange={(e) => onUpdateWelcome({ button_text: e.target.value })}
              className="w-full h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
            />
          </div>

          <div className="pt-2 border-t border-borderSubtle space-y-2">
            <button
              type="button"
              onClick={() => comingSoon("Media backgrounds")}
              className="w-full flex items-center justify-between py-2 text-[13px] text-ink hover:text-primary transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-ink-muted" />
                Image or video
              </span>
              <Plus className="h-4 w-4 text-ink-muted" />
            </button>
          </div>
        </div>
      ) : selectedBlock.kind === "ending" ? (
        <div className="p-4 space-y-5">
          <div>
            <p className="text-[12px] font-semibold text-ink mb-3">Thank You Screen</p>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-[13px] text-ink">Show action button</span>
              <Toggle
                checked={form.thankyou.show_button}
                onChange={(checked) => onUpdateThankYou({ show_button: checked })}
                label="Show action button"
              />
            </div>
          </div>

          {form.thankyou.show_button ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="ending-btn-text" className="text-[12px] font-medium text-ink">
                  Button text
                </label>
                <span className="text-[11px] text-ink-subtle tabular-nums">
                  {form.thankyou.button_text.length}/60
                </span>
              </div>
              <input
                id="ending-btn-text"
                type="text"
                maxLength={60}
                value={form.thankyou.button_text}
                onChange={(e) => onUpdateThankYou({ button_text: e.target.value })}
                className="w-full h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
              />
            </div>
          ) : null}

          <div className="pt-2 border-t border-borderSubtle space-y-2">
            <button
              type="button"
              onClick={() => comingSoon("Redirect to URL")}
              className="w-full flex items-center justify-between py-2 text-[13px] text-ink hover:text-primary transition-colors"
            >
              <span>Redirect on completion</span>
              <Plus className="h-4 w-4 text-ink-muted" />
            </button>
          </div>
        </div>
      ) : selectedQuestion ? (
        <QuestionInspector
          question={selectedQuestion}
          allQuestions={form.questions}
          onUpdateQuestion={onUpdateQuestion}
          onChangeQuestionType={onChangeQuestionType}
        />
      ) : (
        <div className="p-6 text-center text-[13px] text-ink-muted">
          Select a question or screen from the left panel to edit its settings.
        </div>
      )}
    </aside>
  );
}

interface QuestionInspectorProps {
  question: Question;
  allQuestions: Question[];
  onUpdateQuestion: (
    questionId: string,
    patch: {
      required?: boolean;
      settings?: QuestionSettings;
      logic?: LogicRule[];
      options?: QuestionOption[];
    }
  ) => void;
  onChangeQuestionType: (questionId: string, nextType: QuestionType) => Promise<void>;
}

function QuestionInspector({
  question,
  allQuestions,
  onUpdateQuestion,
  onChangeQuestionType,
}: QuestionInspectorProps): React.ReactElement {
  const { comingSoon } = useToast();
  const [changingType, setChangingType] = React.useState(false);
  const currentDef = getQuestionDefinition(question.type);
  const CurrentIcon = currentDef.icon;

  const handleTypeSelect = async (nextType: QuestionType) => {
    if (nextType === question.type) return;
    setChangingType(true);
    try {
      await onChangeQuestionType(question.id, nextType);
    } finally {
      setChangingType(false);
    }
  };

  const updateSettings = (patch: Partial<QuestionSettings>) => {
    onUpdateQuestion(question.id, {
      settings: { ...question.settings, ...patch },
    });
  };

  const addOption = () => {
    const idx = question.options.length;
    const label =
      question.type === "dropdown"
        ? `Option ${idx + 1}`
        : `Choice ${OPTION_LETTERS[idx] ?? idx + 1}`;
    onUpdateQuestion(question.id, {
      options: [
        ...question.options,
        { id: `tmp-${Date.now()}-${idx}`, label, position: idx },
      ],
    });
  };

  const updateOption = (idx: number, label: string) => {
    const next = question.options.map((opt, i) => (i === idx ? { ...opt, label } : opt));
    onUpdateQuestion(question.id, { options: next });
  };

  const moveOption = (idx: number, delta: -1 | 1) => {
    const next = moveListItem(question.options, idx, delta);
    if (next !== question.options) onUpdateQuestion(question.id, { options: next });
  };

  const removeOption = (idx: number) => {
    if (question.options.length <= 1) return;
    const next = question.options
      .filter((_, i) => i !== idx)
      .map((opt, i) => ({ ...opt, position: i }));
    onUpdateQuestion(question.id, { options: next });
  };

  return (
    <div className="p-4 space-y-5">
      {/* Answer Type Switcher */}
      <div>
        <label htmlFor="question-type-select" className="block text-[12px] font-semibold text-ink mb-2">
          Answer type
        </label>
        <div className="relative">
          <span
            className="absolute left-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-[4px] inline-flex items-center justify-center pointer-events-none"
            style={{ backgroundColor: currentDef.badgeBg, color: currentDef.badgeText }}
          >
            <CurrentIcon className="h-3 w-3" />
          </span>
          <select
            id="question-type-select"
            disabled={changingType}
            value={question.type}
            onChange={(e) => void handleTypeSelect(e.target.value as QuestionType)}
            className="w-full h-9 pl-9 pr-3 rounded-control border border-borderSubtle bg-surface text-[13px] font-medium text-ink focus:outline-none focus:border-primary/50 disabled:opacity-60"
          >
            {QUESTION_TYPE_LIST.map((item) => (
              <option key={item.type} value={item.type}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Common Settings */}
      <div className="space-y-3 pt-2 border-t border-borderSubtle">
        <p className="text-[12px] font-semibold text-ink">Settings</p>

        <div className="flex items-center justify-between">
          <span className="text-[13px] text-ink">Required</span>
          <Toggle
            checked={question.required}
            onChange={(checked) => onUpdateQuestion(question.id, { required: checked })}
            label="Required question"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[13px] text-ink">Description</span>
          <Toggle
            checked={question.settings.show_description !== false}
            onChange={(checked) => updateSettings({ show_description: checked })}
            label="Show description"
          />
        </div>

        {/* Multiple Choice specific */}
        {question.type === "multiple_choice" ? (
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-ink">Multiple selection</span>
            <Toggle
              checked={Boolean(question.settings.allow_multiple)}
              onChange={(checked) => updateSettings({ allow_multiple: checked })}
              label="Allow multiple selection"
            />
          </div>
        ) : null}

        {/* Rating specific */}
        {question.type === "rating" ? (
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="rating-max-select" className="text-[13px] text-ink">
                Scale (3 to 10)
              </label>
              <span className="text-[12px] font-semibold text-ink tabular-nums">
                {question.settings.rating_max ?? 5} stars
              </span>
            </div>
            <input
              id="rating-max-select"
              type="range"
              min={3}
              max={10}
              value={question.settings.rating_max ?? 5}
              onChange={(e) => updateSettings({ rating_max: Number(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>
        ) : null}

        {/* Number specific */}
        {question.type === "number" ? (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label htmlFor="num-min" className="block text-[11px] font-medium text-ink-muted mb-1">
                Min number
              </label>
              <input
                id="num-min"
                type="number"
                value={question.settings.min_value ?? ""}
                placeholder="None"
                onChange={(e) =>
                  updateSettings({
                    min_value: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="w-full h-8 px-2.5 rounded-control border border-borderSubtle text-[13px] text-ink focus:outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label htmlFor="num-max" className="block text-[11px] font-medium text-ink-muted mb-1">
                Max number
              </label>
              <input
                id="num-max"
                type="number"
                value={question.settings.max_value ?? ""}
                placeholder="None"
                onChange={(e) =>
                  updateSettings({
                    max_value: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="w-full h-8 px-2.5 rounded-control border border-borderSubtle text-[13px] text-ink focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>
        ) : null}

        {/* Text / Email placeholder & max_chars */}
        {(question.type === "short_text" ||
          question.type === "long_text" ||
          question.type === "email" ||
          question.type === "number") && (
          <div className="pt-1">
            <label htmlFor="q-placeholder" className="block text-[11px] font-medium text-ink-muted mb-1">
              Placeholder text
            </label>
            <input
              id="q-placeholder"
              type="text"
              value={question.settings.placeholder ?? ""}
              onChange={(e) => updateSettings({ placeholder: e.target.value })}
              placeholder="Custom placeholder..."
              className="w-full h-8 px-2.5 rounded-control border border-borderSubtle text-[13px] text-ink focus:outline-none focus:border-primary/50"
            />
          </div>
        )}

        {(question.type === "short_text" || question.type === "long_text") && (
          <div className="pt-1">
            <label htmlFor="q-max-chars" className="block text-[11px] font-medium text-ink-muted mb-1">
              Max characters (optional)
            </label>
            <input
              id="q-max-chars"
              type="number"
              min={1}
              value={question.settings.max_chars ?? ""}
              placeholder="No limit"
              onChange={(e) =>
                updateSettings({
                  max_chars:
                    e.target.value === "" ? null : Math.max(1, Math.floor(Number(e.target.value))),
                })
              }
              className="w-full h-8 px-2.5 rounded-control border border-borderSubtle text-[13px] text-ink focus:outline-none focus:border-primary/50"
            />
          </div>
        )}

        {question.type === "file_upload" && (
          <div className="space-y-2.5 pt-1">
            <div>
              <label htmlFor="q-max-file-mb" className="block text-[11px] font-medium text-ink-muted mb-1">
                Max file size (MB, 1–25)
              </label>
              <input
                id="q-max-file-mb"
                type="number"
                min={1}
                max={25}
                value={question.settings.max_file_size_mb ?? 10}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(25, Math.floor(Number(e.target.value)) || 10));
                  updateSettings({ max_file_size_mb: val });
                }}
                className="w-full h-8 px-2.5 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label htmlFor="q-allowed-exts" className="block text-[11px] font-medium text-ink-muted mb-1">
                Allowed extensions (comma-separated)
              </label>
              <input
                id="q-allowed-exts"
                type="text"
                value={(question.settings.allowed_extensions ?? ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"]).join(", ")}
                onChange={(e) => {
                  const exts = e.target.value
                    .split(",")
                    .map((s) => s.trim().toLowerCase().replace(/^\./, ""))
                    .filter(Boolean);
                  updateSettings({ allowed_extensions: exts });
                }}
                placeholder="pdf, png, jpg, docx"
                className="w-full h-8 px-2.5 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>
        )}
      </div>

      {/* Options Editor in Inspector for Choice & Dropdown */}
      {currentDef.hasOptions ? (
        <div className="space-y-2 pt-3 border-t border-borderSubtle">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-ink">
              Choices ({question.options.length})
            </span>
            <button
              type="button"
              onClick={addOption}
              className="text-[12px] font-medium text-primary hover:underline"
            >
              + Add
            </button>
          </div>

          <div className="space-y-1.5">
            {question.options.map((opt, idx) => (
              <div key={opt.id} className="flex items-center gap-1.5">
                <span className="text-[11px] text-ink-muted w-4 tabular-nums">
                  {question.type === "multiple_choice"
                    ? OPTION_LETTERS[idx] ?? idx + 1
                    : `${idx + 1}.`}
                </span>
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  className="flex-1 min-w-0 h-8 px-2 rounded-control border border-borderSubtle text-[12px] text-ink focus:outline-none focus:border-primary/50"
                />
                {question.options.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => moveOption(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move choice ${idx + 1} up`}
                      className="p-0.5 text-ink-muted hover:text-ink rounded disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveOption(idx, 1)}
                      disabled={idx === question.options.length - 1}
                      aria-label={`Move choice ${idx + 1} down`}
                      className="p-0.5 text-ink-muted hover:text-ink rounded disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : null}
                {question.options.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    aria-label={`Delete choice ${idx + 1}`}
                    className="p-1 text-ink-muted hover:text-red-600 rounded"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Media & Logic Jumps */}
      <div className="pt-3 border-t border-borderSubtle space-y-3">
        <button
          type="button"
          onClick={() => comingSoon("Question media")}
          className="w-full flex items-center justify-between py-1 text-[13px] text-ink hover:text-primary transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-ink-muted" />
            Image or video
          </span>
          <Plus className="h-4 w-4 text-ink-muted" />
        </button>

        <LogicRulesEditor
          question={question}
          allQuestions={allQuestions}
          onChange={(nextLogic) => onUpdateQuestion(question.id, { logic: nextLogic })}
        />
      </div>
    </div>
  );
}

function LogicRulesEditor({
  question,
  allQuestions,
  onChange,
}: {
  question: Question;
  allQuestions: Question[];
  onChange: (rules: LogicRule[]) => void;
}): React.ReactElement {
  const currentIdx = allQuestions.findIndex((q) => q.id === question.id);
  const laterQuestions = currentIdx >= 0 ? allQuestions.slice(currentIdx + 1) : [];
  const rules = question.logic ?? [];
  const def = getQuestionDefinition(question.type);

  const addRule = () => {
    const defaultVal =
      question.type === "yes_no"
        ? "yes"
        : def.hasOptions && question.options.length > 0
          ? question.options[0].id
          : "";
    const defaultTarget = laterQuestions[0];
    const newRule: LogicRule = {
      id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      op: "equals",
      value: defaultVal,
      target_type: defaultTarget ? "question" : "ending",
      target_question_id: defaultTarget ? defaultTarget.id : null,
    };
    onChange([...rules, newRule]);
  };

  const updateRule = (idx: number, patch: Partial<LogicRule>) => {
    const next = rules.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  };

  const removeRule = (idx: number) => {
    onChange(rules.filter((_, i) => i !== idx));
  };

  return (
    <div className="pt-2 border-t border-borderSubtle space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink">
          <GitBranch className="h-3.5 w-3.5 text-ink-muted" />
          <span>Logic jumps</span>
          {rules.length > 0 ? (
            <span className="text-[11px] font-normal text-ink-muted tabular-nums">
              ({rules.length})
            </span>
          ) : null}
        </span>
        <button
          type="button"
          onClick={addRule}
          className="text-[12px] font-medium text-primary hover:underline"
        >
          + Add rule
        </button>
      </div>

      {rules.length === 0 ? (
        <p className="text-[11px] text-ink-muted">
          Always continues to the next question unless a rule matches.
        </p>
      ) : (
        <div className="space-y-2">
          {rules.map((rule, idx) => {
            const targetValue =
              rule.target_type === "ending"
                ? "__ending__"
                : rule.target_question_id ?? "__ending__";

            return (
              <div
                key={rule.id}
                className="rounded-control border border-borderSubtle bg-appBg/60 p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium text-ink-muted">
                    If answer
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRule(idx)}
                    aria-label={`Remove logic rule ${idx + 1}`}
                    className="p-0.5 text-ink-muted hover:text-red-600 rounded"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label={`Rule ${idx + 1} condition`}
                    value={rule.op}
                    onChange={(e) =>
                      updateRule(idx, { op: e.target.value as LogicOperator })
                    }
                    className="h-8 px-2 rounded-control border border-borderSubtle bg-surface text-[12px] text-ink focus:outline-none focus:border-primary/50"
                  >
                    <option value="equals">equals</option>
                    <option value="not_equals">not equals</option>
                    <option value="contains">contains</option>
                  </select>

                  {question.type === "yes_no" && rule.op !== "contains" ? (
                    <select
                      aria-label={`Rule ${idx + 1} value`}
                      value={rule.value || "yes"}
                      onChange={(e) => updateRule(idx, { value: e.target.value })}
                      className="h-8 px-2 rounded-control border border-borderSubtle bg-surface text-[12px] text-ink focus:outline-none focus:border-primary/50"
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  ) : def.hasOptions && rule.op !== "contains" && question.options.length > 0 ? (
                    <select
                      aria-label={`Rule ${idx + 1} value`}
                      value={rule.value}
                      onChange={(e) => updateRule(idx, { value: e.target.value })}
                      className="h-8 px-2 rounded-control border border-borderSubtle bg-surface text-[12px] text-ink focus:outline-none focus:border-primary/50"
                    >
                      {!question.options.some((o) => o.id === rule.value) ? (
                        <option value={rule.value}>Select choice...</option>
                      ) : null}
                      {question.options.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      aria-label={`Rule ${idx + 1} value`}
                      value={rule.value}
                      placeholder="Value..."
                      onChange={(e) => updateRule(idx, { value: e.target.value })}
                      className="h-8 px-2 rounded-control border border-borderSubtle bg-surface text-[12px] text-ink focus:outline-none focus:border-primary/50 min-w-0"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">
                    Then jump to
                  </label>
                  <select
                    aria-label={`Rule ${idx + 1} target`}
                    value={targetValue}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "__ending__") {
                        updateRule(idx, {
                          target_type: "ending",
                          target_question_id: null,
                        });
                      } else {
                        updateRule(idx, {
                          target_type: "question",
                          target_question_id: val,
                        });
                      }
                    }}
                    className="w-full h-8 px-2 rounded-control border border-borderSubtle bg-surface text-[12px] text-ink focus:outline-none focus:border-primary/50"
                  >
                    {laterQuestions.map((lq) => {
                      const qIdx = allQuestions.findIndex((item) => item.id === lq.id);
                      return (
                        <option key={lq.id} value={lq.id}>
                          Q{qIdx + 1}: {lq.title}
                        </option>
                      );
                    })}
                    <option value="__ending__">End of form (Thank you)</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DesignInspector({
  theme,
  onUpdateTheme,
}: {
  theme: ThemeConfig;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
}): React.ReactElement {
  return (
    <div className="p-4 space-y-5">
      <div>
        <p className="text-[12px] font-semibold text-ink mb-2.5">Theme presets</p>
        <div className="grid grid-cols-1 gap-2">
          {THEME_PRESETS.map((preset) => {
            const active =
              preset.theme.bg_color === theme.bg_color &&
              preset.theme.button_color === theme.button_color &&
              preset.theme.font_family === theme.font_family;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdateTheme(preset.theme)}
                className={`rounded-control border p-2.5 flex items-center justify-between text-left transition-colors ${
                  active
                    ? "border-ink bg-appBg"
                    : "border-borderSubtle hover:bg-appBg/60"
                }`}
              >
                <div>
                  <p className="text-[13px] font-medium text-ink">{preset.name}</p>
                  <p className="text-[11px] text-ink-muted">{preset.theme.font_family}</p>
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className="h-5 w-5 rounded-full border border-borderSubtle"
                    style={{ backgroundColor: preset.theme.bg_color }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border border-borderSubtle"
                    style={{ backgroundColor: preset.theme.button_color }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-borderSubtle">
        <label htmlFor="theme-font" className="block text-[12px] font-semibold text-ink mb-2">
          Font
        </label>
        <select
          id="theme-font"
          value={theme.font_family}
          onChange={(e) => onUpdateTheme({ font_family: e.target.value as FontFamilyOption })}
          className="w-full h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
        >
          {FONT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-3 border-t border-borderSubtle space-y-2.5">
        <p className="text-[12px] font-semibold text-ink">Custom colors</p>
        {(
          [
            { key: "bg_color", label: "Background" },
            { key: "text_color", label: "Questions & text" },
            { key: "button_color", label: "Buttons" },
            { key: "button_text_color", label: "Button text" },
            { key: "accent_color", label: "Accent" },
          ] as Array<{ key: keyof ThemeConfig; label: string }>
        ).map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-ink">{item.label}</span>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <span className="text-[11px] font-mono text-ink-muted uppercase">
                {theme[item.key]}
              </span>
              <input
                type="color"
                value={theme[item.key]}
                onChange={(e) => onUpdateTheme({ [item.key]: e.target.value })}
                aria-label={`${item.label} color`}
                className="h-6 w-8 rounded border border-borderSubtle bg-transparent cursor-pointer"
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
