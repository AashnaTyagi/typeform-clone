"use client";

import React from "react";
import { ArrowRight, Check, ChevronDown, Plus, Star, Upload, X } from "lucide-react";
import type { SelectedBlock } from "@/components/builder/PagesSidebar";
import { Button } from "@/components/ui/Button";
import { getFontFamilyCss } from "@/lib/theme";
import type {
  FormDetail,
  Question,
  QuestionOption,
  ThankYouConfig,
  WelcomeScreenConfig,
} from "@/lib/types";

interface QuestionCanvasProps {
  form: FormDetail;
  selectedBlock: SelectedBlock;
  previewDevice: "desktop" | "mobile";
  onUpdateWelcome: (patch: Partial<WelcomeScreenConfig>) => void;
  onUpdateThankYou: (patch: Partial<ThankYouConfig>) => void;
  onUpdateQuestion: (
    questionId: string,
    patch: { title?: string; description?: string | null; options?: QuestionOption[] }
  ) => void;
  onOpenAddContent: () => void;
}

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

interface AutoGrowTextProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
}

/** Single-paragraph text field that wraps and grows with its content (no clipping). */
function AutoGrowText({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
}: AutoGrowTextProps): React.ReactElement {
  const ref = React.useRef<HTMLTextAreaElement>(null);

  const resize = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  React.useLayoutEffect(() => {
    resize();
  }, [value, resize]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let lastWidth = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth !== lastWidth) {
        lastWidth = el.clientWidth;
        resize();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [resize]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`resize-none overflow-hidden break-words ${className ?? ""}`}
    />
  );
}

export function QuestionCanvas({
  form,
  selectedBlock,
  previewDevice,
  onUpdateWelcome,
  onUpdateThankYou,
  onUpdateQuestion,
  onOpenAddContent,
}: QuestionCanvasProps): React.ReactElement {
  const { theme, welcome_screen, thankyou, settings, questions } = form;
  const selectedQuestionIndex =
    selectedBlock.kind === "question"
      ? questions.findIndex((q) => q.id === selectedBlock.id)
      : -1;
  const selectedQuestion =
    selectedQuestionIndex >= 0 ? questions[selectedQuestionIndex] : null;

  const frameClass =
    previewDevice === "mobile"
      ? "w-[360px] max-w-full min-h-[560px] rounded-[28px] border-[6px] border-[#2A222B] shadow-popover px-5 py-8"
      : "w-full max-w-[820px] min-h-[480px] rounded-card border border-borderSubtle shadow-card px-8 py-12 sm:px-16 sm:py-16";

  const canvasStyle: React.CSSProperties = {
    backgroundColor: theme.bg_color,
    color: theme.text_color,
    fontFamily: getFontFamilyCss(theme.font_family),
  };

  return (
    <div className="flex-1 min-w-0 bg-appBg flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
      <div className={`${frameClass} flex flex-col justify-center transition-all`} style={canvasStyle}>
        {selectedBlock.kind === "welcome" ? (
          <div className="max-w-lg mx-auto w-full text-center space-y-5">
            {!welcome_screen.enabled ? (
              <div className="rounded-card border border-dashed border-current/25 px-4 py-3 text-[13px] opacity-85 flex flex-col sm:flex-row items-center justify-center gap-3">
                <span>Welcome screen is currently hidden from respondents.</span>
                <button
                  type="button"
                  onClick={() => onUpdateWelcome({ enabled: true })}
                  className="px-3 py-1 rounded-control text-[12px] font-medium"
                  style={{
                    backgroundColor: theme.button_color,
                    color: theme.button_text_color,
                  }}
                >
                  Enable welcome screen
                </button>
              </div>
            ) : null}

            <AutoGrowText
              value={welcome_screen.title}
              onChange={(value) => onUpdateWelcome({ title: value })}
              placeholder="Welcome title..."
              ariaLabel="Welcome screen title"
              className={`w-full bg-transparent text-center font-semibold tracking-tight focus:outline-none border-b border-transparent focus:border-current/25 pb-1 ${
                previewDevice === "mobile" ? "text-[26px]" : "text-[26px] sm:text-[32px]"
              }`}
            />

            <textarea
              value={welcome_screen.description}
              onChange={(e) => onUpdateWelcome({ description: e.target.value })}
              placeholder="Add an optional introduction for your respondents..."
              aria-label="Welcome screen description"
              rows={2}
              className="w-full bg-transparent text-center text-[15px] opacity-75 resize-none focus:outline-none border-b border-transparent focus:border-current/20"
            />

            <div className="pt-2">
              <span
                className="inline-flex items-center justify-center rounded-control px-6 py-2.5 text-[15px] font-medium shadow-soft"
                style={{
                  backgroundColor: theme.button_color,
                  color: theme.button_text_color,
                }}
              >
                {welcome_screen.button_text || "Get started"}
              </span>
            </div>
          </div>
        ) : selectedBlock.kind === "ending" ? (
          <div className="max-w-lg mx-auto w-full text-center space-y-5">
            <AutoGrowText
              value={thankyou.title}
              onChange={(value) => onUpdateThankYou({ title: value })}
              placeholder="Thank you title..."
              ariaLabel="Thank you screen title"
              className={`w-full bg-transparent text-center font-semibold tracking-tight focus:outline-none border-b border-transparent focus:border-current/25 pb-1 ${
                previewDevice === "mobile" ? "text-[26px]" : "text-[26px] sm:text-[32px]"
              }`}
            />

            <textarea
              value={thankyou.description}
              onChange={(e) => onUpdateThankYou({ description: e.target.value })}
              placeholder="Add a closing note (optional)..."
              aria-label="Thank you screen description"
              rows={2}
              className="w-full bg-transparent text-center text-[15px] opacity-75 resize-none focus:outline-none border-b border-transparent focus:border-current/20"
            />

            {thankyou.show_button ? (
              <div className="pt-2">
                <span
                  className="inline-flex items-center justify-center rounded-control px-5 py-2.5 text-[14px] font-medium shadow-soft"
                  style={{
                    backgroundColor: theme.button_color,
                    color: theme.button_text_color,
                  }}
                >
                  {thankyou.button_text || "Submit another response"}
                </span>
              </div>
            ) : null}
          </div>
        ) : selectedQuestion ? (
          <QuestionEditorSurface
            question={selectedQuestion}
            questionNumber={selectedQuestionIndex + 1}
            showQuestionNumber={settings.show_question_number}
            confirmButtonText={settings.confirm_button_text}
            theme={theme}
            isMobile={previewDevice === "mobile"}
            onUpdateQuestion={onUpdateQuestion}
          />
        ) : (
          <div className="text-center space-y-4 py-8">
            <p className="text-[16px] font-medium opacity-80">
              This form has no questions yet.
            </p>
            <Button variant="primary" size="md" onClick={onOpenAddContent}>
              <Plus className="h-4 w-4" />
              Add your first question
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface QuestionEditorSurfaceProps {
  question: Question;
  questionNumber: number;
  showQuestionNumber: boolean;
  confirmButtonText: string;
  theme: FormDetail["theme"];
  isMobile: boolean;
  onUpdateQuestion: (
    questionId: string,
    patch: { title?: string; description?: string | null; options?: QuestionOption[] }
  ) => void;
}

function QuestionEditorSurface({
  question,
  questionNumber,
  showQuestionNumber,
  confirmButtonText,
  theme,
  isMobile,
  onUpdateQuestion,
}: QuestionEditorSurfaceProps): React.ReactElement {
  const showDescription = question.settings.show_description !== false;

  const updateOptionLabel = (optionIndex: number, label: string) => {
    const next = question.options.map((opt, idx) =>
      idx === optionIndex ? { ...opt, label } : opt
    );
    onUpdateQuestion(question.id, { options: next });
  };

  const addOption = () => {
    const nextIndex = question.options.length;
    const prefix = question.type === "dropdown" ? "Option" : "Choice";
    const letter = OPTION_LETTERS[nextIndex] ?? `${nextIndex + 1}`;
    const label =
      question.type === "dropdown" ? `${prefix} ${nextIndex + 1}` : `${prefix} ${letter}`;
    const next: QuestionOption[] = [
      ...question.options,
      { id: `tmp-${Date.now()}-${nextIndex}`, label, position: nextIndex },
    ];
    onUpdateQuestion(question.id, { options: next });
  };

  const removeOption = (optionIndex: number) => {
    if (question.options.length <= 1) return;
    const next = question.options
      .filter((_, idx) => idx !== optionIndex)
      .map((opt, idx) => ({ ...opt, position: idx }));
    onUpdateQuestion(question.id, { options: next });
  };

  return (
    <div className="max-w-xl mx-auto w-full space-y-5">
      {/* Question Number + Title */}
      <div className="flex items-start gap-3">
        {showQuestionNumber ? (
          <span
            className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold shrink-0"
            style={{ color: theme.accent_color }}
          >
            <span>{questionNumber}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        ) : null}

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-1">
            <AutoGrowText
              value={question.title}
              onChange={(value) => onUpdateQuestion(question.id, { title: value })}
              placeholder="Type your question here..."
              ariaLabel="Question title"
              className={`w-full min-w-0 bg-transparent font-medium leading-snug focus:outline-none border-b border-transparent focus:border-current/25 pb-0.5 ${
                isMobile ? "text-[20px]" : "text-[20px] sm:text-[24px]"
              }`}
            />
            {question.required ? (
              <span
                className="text-[20px] font-semibold shrink-0"
                style={{ color: theme.accent_color }}
                title="Required"
              >
                *
              </span>
            ) : null}
          </div>

          {showDescription ? (
            <AutoGrowText
              value={question.description ?? ""}
              onChange={(value) =>
                onUpdateQuestion(question.id, { description: value || null })
              }
              placeholder="Description (optional)"
              ariaLabel="Question description"
              className="mt-1.5 w-full min-w-0 bg-transparent text-[14px] italic opacity-65 placeholder:opacity-70 focus:outline-none border-b border-transparent focus:border-current/20"
            />
          ) : null}
        </div>
      </div>

      {/* Type-Specific Live Preview / Inline Editor */}
      <div className={showQuestionNumber ? (isMobile ? "pl-0" : "pl-7") : ""}>
        {(question.type === "short_text" ||
          question.type === "email" ||
          question.type === "number") && (
          <div className="space-y-2">
            <div className="border-b-2 border-current/25 py-2 text-[17px] opacity-45">
              {question.settings.placeholder ||
                (question.type === "email"
                  ? "name@example.com"
                  : question.type === "number"
                    ? "Type a number..."
                    : "Type your answer here...")}
            </div>
            {question.type === "number" &&
            (question.settings.min_value != null || question.settings.max_value != null) ? (
              <p className="text-[12px] opacity-60">
                Allowed range: {question.settings.min_value ?? "−∞"} to{" "}
                {question.settings.max_value ?? "∞"}
              </p>
            ) : null}
          </div>
        )}

        {question.type === "long_text" && (
          <div className="space-y-1.5">
            <div className="border-b-2 border-current/25 py-2 min-h-[60px] text-[17px] opacity-45">
              {question.settings.placeholder || "Type your answer here..."}
            </div>
            <p className="text-[11px] opacity-60">
              Shift ⇧ + Enter ↵ to make a line break
            </p>
          </div>
        )}

        {question.type === "multiple_choice" && (
          <div className="space-y-2.5">
            {question.settings.allow_multiple ? (
              <p className="text-[12px] font-medium opacity-70">Choose as many as you like</p>
            ) : null}
            <div className="space-y-2 max-w-md">
              {question.options.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="group flex items-center gap-2.5 rounded-control border border-current/25 bg-current/[0.04] px-3 py-2"
                >
                  <span className="h-6 w-6 rounded-[4px] border border-current/30 text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) => updateOptionLabel(idx, e.target.value)}
                    aria-label={`Choice ${OPTION_LETTERS[idx] ?? idx + 1}`}
                    className="flex-1 min-w-0 bg-transparent text-[14px] font-medium focus:outline-none"
                  />
                  {question.options.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeOption(idx)}
                      aria-label={`Remove choice ${idx + 1}`}
                      className="opacity-0 group-hover:opacity-70 hover:!opacity-100 p-0.5 rounded transition-opacity"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addOption}
              className="text-[13px] font-medium underline underline-offset-4 opacity-75 hover:opacity-100 transition-opacity"
            >
              Add choice
            </button>
          </div>
        )}

        {question.type === "dropdown" && (
          <div className="space-y-3 max-w-md">
            <div className="border-b-2 border-current/25 py-2 flex items-center justify-between text-[16px] opacity-55">
              <span>Type or select an option</span>
              <ChevronDown className="h-4 w-4" />
            </div>

            <div className="rounded-control border border-current/15 bg-current/[0.03] p-3 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider opacity-60">
                Dropdown options ({question.options.length})
              </p>
              {question.options.map((opt, idx) => (
                <div key={opt.id} className="group flex items-center gap-2">
                  <span className="text-[11px] opacity-55 w-4 tabular-nums">{idx + 1}.</span>
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) => updateOptionLabel(idx, e.target.value)}
                    aria-label={`Dropdown option ${idx + 1}`}
                    className="flex-1 min-w-0 bg-transparent border-b border-transparent focus:border-current/25 py-0.5 text-[13px] focus:outline-none"
                  />
                  {question.options.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeOption(idx)}
                      aria-label={`Remove option ${idx + 1}`}
                      className="opacity-0 group-hover:opacity-70 hover:!opacity-100 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              ))}
              <button
                type="button"
                onClick={addOption}
                className="pt-1 text-[12px] font-medium underline underline-offset-4 opacity-75 hover:opacity-100"
              >
                + Add option
              </button>
            </div>
          </div>
        )}

        {question.type === "yes_no" && (
          <div className="flex flex-wrap gap-2.5 max-w-sm">
            {[
              { key: "Y", label: "Yes" },
              { key: "N", label: "No" },
            ].map((item) => (
              <div
                key={item.key}
                className="min-w-[140px] flex items-center gap-2.5 rounded-control border border-current/25 bg-current/[0.04] px-3.5 py-2.5 text-[14px] font-medium"
              >
                <span className="h-6 w-6 rounded-[4px] border border-current/30 text-[11px] font-semibold inline-flex items-center justify-center">
                  {item.key}
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}

        {question.type === "rating" && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {Array.from(
              { length: Math.min(10, Math.max(3, question.settings.rating_max ?? 5)) },
              (_, i) => i + 1
            ).map((num) => (
              <div key={num} className="flex flex-col items-center gap-1">
                <div className="h-10 w-10 rounded-control border border-current/20 bg-current/[0.03] inline-flex items-center justify-center">
                  <Star className="h-5 w-5 opacity-70" />
                </div>
                <span className="text-[11px] opacity-60 tabular-nums">{num}</span>
              </div>
            ))}
          </div>
        )}

        {question.type === "file_upload" && (
          <div className="max-w-md rounded-card border-2 border-dashed border-current/25 bg-current/[0.03] px-6 py-7 text-center space-y-2">
            <Upload className="h-6 w-6 mx-auto opacity-70" />
            <p className="text-[14px] font-medium">Choose a file or drag and drop</p>
            <p className="text-[12px] opacity-60">
              Max {question.settings.max_file_size_mb ?? 10} MB ·{" "}
              {(question.settings.allowed_extensions ?? ["pdf", "png", "jpg", "docx", "txt"])
                .map((e) => `.${e}`)
                .join(", ")}
            </p>
          </div>
        )}

        {/* Confirm Button Preview */}
        <div className="pt-6 flex items-center gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-control px-4 py-2 text-[14px] font-semibold shadow-soft"
            style={{
              backgroundColor: theme.button_color,
              color: theme.button_text_color,
            }}
          >
            <span>{confirmButtonText || "OK"}</span>
            <Check className="h-3.5 w-3.5" />
          </span>
          <span className="text-[12px] opacity-60">press Enter ↵</span>
        </div>
      </div>
    </div>
  );
}