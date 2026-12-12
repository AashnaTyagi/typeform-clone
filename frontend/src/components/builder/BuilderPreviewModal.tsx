"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Monitor,
  RotateCcw,
  Smartphone,
  Star,
  Upload,
  X,
} from "lucide-react";
import { evaluateNextQuestionIndex } from "@/lib/logic";
import { getQuestionDefinition } from "@/lib/question-registry";
import { getFontFamilyCss } from "@/lib/theme";
import type { AnswerValue, FormDetail, Question, UploadedFileMeta } from "@/lib/types";

interface BuilderPreviewModalProps {
  open: boolean;
  onClose: () => void;
  form: FormDetail;
}

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function BuilderPreviewModal({
  open,
  onClose,
  form,
}: BuilderPreviewModalProps): React.ReactElement | null {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [step, setStep] = useState<number>(0); // -1 welcome, 0..N-1 questions, N thankyou
  const [history, setHistory] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStep(form.welcome_screen.enabled ? -1 : 0);
      setHistory([]);
      setAnswers({});
      setError(null);
    }
  }, [open, form.welcome_screen.enabled]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const { theme, welcome_screen, thankyou, settings, questions } = form;
  const total = questions.length;
  const isWelcome = step === -1;
  const isThankYou = step >= total;
  const currentQuestion: Question | null =
    !isWelcome && !isThankYou ? questions[step] ?? null : null;

  const progressPct =
    total === 0 ? 100 : isWelcome ? 0 : isThankYou ? 100 : Math.round(((step + 1) / total) * 100);

  const validateCurrent = (): boolean => {
    if (!currentQuestion) return true;
    const def = getQuestionDefinition(currentQuestion.type);
    const val = answers[currentQuestion.id] ?? null;
    const msg = def.validateClient(val, currentQuestion.required, currentQuestion.settings);
    setError(msg);
    return msg === null;
  };

  const goNext = () => {
    if (isWelcome) {
      setHistory([]);
      setStep(0);
      setError(null);
      return;
    }
    if (!validateCurrent() || !currentQuestion) return;
    setError(null);
    const nextTarget = evaluateNextQuestionIndex(questions, step, answers[currentQuestion.id]);
    if (nextTarget === "ending") {
      setStep(total);
    } else {
      setHistory((prev) => [...prev, step]);
      setStep(nextTarget);
    }
  };

  const goBack = () => {
    setError(null);
    if (history.length > 0) {
      const prevStep = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setStep(prevStep);
      return;
    }
    const minStep = welcome_screen.enabled ? -1 : 0;
    setStep((s) => Math.max(minStep, s - 1));
  };

  const setVal = (qid: string, val: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [qid]: val }));
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Draft form preview"
    >
      {/* Top Bar */}
      <div className="h-12 bg-surface border-b border-borderSubtle px-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
          <span>Preview</span>
          <span className="text-ink-subtle">·</span>
          <span className="text-ink-muted truncate max-w-[200px]">{form.title}</span>
        </div>

        <div className="flex items-center gap-1 rounded-control border border-borderSubtle p-0.5 bg-appBg">
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            aria-label="Desktop preview"
            className={`h-7 px-2.5 rounded-[6px] inline-flex items-center gap-1 text-[12px] font-medium ${
              device === "desktop" ? "bg-surface text-ink shadow-soft" : "text-ink-muted"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            aria-label="Mobile preview"
            className={`h-7 px-2.5 rounded-[6px] inline-flex items-center gap-1 text-[12px] font-medium ${
              device === "mobile" ? "bg-surface text-ink shadow-soft" : "text-ink-muted"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setStep(welcome_screen.enabled ? -1 : 0);
              setHistory([]);
              setAnswers({});
              setError(null);
            }}
            className="h-8 px-2.5 rounded-control text-[12px] font-medium text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="h-8 w-8 rounded-control text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Preview Stage */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
        <div
          className={`relative overflow-hidden flex flex-col justify-between transition-all ${
            device === "mobile"
              ? "w-[375px] h-[660px] rounded-[28px] border-[6px] border-[#2A222B] shadow-popover"
              : "w-full max-w-[920px] h-[560px] rounded-card border border-borderSubtle shadow-popover"
          }`}
          style={{
            backgroundColor: theme.bg_color,
            color: theme.text_color,
            fontFamily: getFontFamilyCss(theme.font_family),
          }}
        >
          {/* Progress Bar */}
          {settings.show_progress_bar ? (
            <div className="h-1 w-full bg-current/10">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: theme.accent_color }}
              />
            </div>
          ) : (
            <div className="h-1" />
          )}

          {/* Content */}
          <div className="flex-1 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
            {isWelcome ? (
              <div className="max-w-md w-full text-center space-y-4">
                <h2 className="text-[28px] font-semibold">{welcome_screen.title}</h2>
                {welcome_screen.description ? (
                  <p className="text-[15px] opacity-75">{welcome_screen.description}</p>
                ) : null}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={goNext}
                    className="rounded-control px-6 py-2.5 text-[15px] font-medium"
                    style={{
                      backgroundColor: theme.button_color,
                      color: theme.button_text_color,
                    }}
                  >
                    {welcome_screen.button_text || "Get started"}
                  </button>
                </div>
              </div>
            ) : isThankYou ? (
              <div className="max-w-md w-full text-center space-y-4">
                <h2 className="text-[28px] font-semibold">{thankyou.title}</h2>
                {thankyou.description ? (
                  <p className="text-[15px] opacity-75">{thankyou.description}</p>
                ) : null}
                {thankyou.show_button ? (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(welcome_screen.enabled ? -1 : 0);
                        setHistory([]);
                        setAnswers({});
                      }}
                      className="rounded-control px-5 py-2.5 text-[14px] font-medium"
                      style={{
                        backgroundColor: theme.button_color,
                        color: theme.button_text_color,
                      }}
                    >
                      {thankyou.button_text || "Submit another response"}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : currentQuestion ? (
              <div className="max-w-lg w-full space-y-5">
                <div className="flex items-start gap-2.5">
                  {settings.show_question_number ? (
                    <span
                      className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold shrink-0"
                      style={{ color: theme.accent_color }}
                    >
                      <span>{step + 1}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                  <div>
                    <h3 className="text-[22px] font-medium leading-snug">
                      {currentQuestion.title}
                      {currentQuestion.required ? (
                        <span style={{ color: theme.accent_color }}> *</span>
                      ) : null}
                    </h3>
                    {currentQuestion.description &&
                    currentQuestion.settings.show_description !== false ? (
                      <p className="mt-1 text-[14px] opacity-70">
                        {currentQuestion.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className={settings.show_question_number ? "pl-6 space-y-4" : "space-y-4"}>
                  <PreviewInput
                    question={currentQuestion}
                    value={answers[currentQuestion.id] ?? null}
                    onChange={(val) => setVal(currentQuestion.id, val)}
                    accentColor={theme.accent_color}
                  />

                  {error ? <p className="text-[13px] text-red-500 font-medium">{error}</p> : null}

                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1.5 rounded-control px-4 py-2 text-[14px] font-semibold"
                    style={{
                      backgroundColor: theme.button_color,
                      color: theme.button_text_color,
                    }}
                  >
                    <span>
                      {step === total - 1 ? "Submit" : settings.confirm_button_text || "OK"}
                    </span>
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bottom Navigation Arrows */}
          {settings.show_navigation_arrows && !isThankYou ? (
            <div className="px-5 py-3 flex justify-end gap-1">
              <button
                type="button"
                onClick={goBack}
                disabled={step <= (welcome_screen.enabled ? -1 : 0)}
                aria-label="Previous question"
                className="h-8 w-8 rounded-control border border-current/20 inline-flex items-center justify-center disabled:opacity-30"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next question"
                className="h-8 w-8 rounded-control border border-current/20 inline-flex items-center justify-center"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="h-4" />
          )}
        </div>
      </div>
    </div>
  );
}

function PreviewInput({
  question,
  value,
  onChange,
  accentColor,
}: {
  question: Question;
  value: AnswerValue;
  onChange: (val: AnswerValue) => void;
  accentColor: string;
}): React.ReactElement {
  if (question.type === "short_text" || question.type === "email" || question.type === "number") {
    return (
      <input
        type={question.type === "number" ? "number" : question.type === "email" ? "email" : "text"}
        value={typeof value === "string" || typeof value === "number" ? String(value) : ""}
        onChange={(e) =>
          onChange(
            question.type === "number"
              ? e.target.value === ""
                ? null
                : Number(e.target.value)
              : e.target.value
          )
        }
        placeholder={question.settings.placeholder ?? "Type your answer here..."}
        className="w-full bg-transparent border-b-2 border-current/30 focus:border-current py-2 text-[17px] focus:outline-none"
      />
    );
  }

  if (question.type === "long_text") {
    return (
      <textarea
        rows={3}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.settings.placeholder ?? "Type your answer here..."}
        className="w-full bg-transparent border-b-2 border-current/30 focus:border-current py-2 text-[16px] resize-none focus:outline-none"
      />
    );
  }

  if (question.type === "multiple_choice") {
    const multi = Boolean(question.settings.allow_multiple);
    const selectedList = Array.isArray(value)
      ? value
      : typeof value === "string"
        ? [value]
        : [];

    return (
      <div className="space-y-2">
        {question.options.map((opt, idx) => {
          const selected = selectedList.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                if (!multi) {
                  onChange(opt.id);
                } else {
                  const next = selected
                    ? selectedList.filter((id) => id !== opt.id)
                    : [...selectedList, opt.id];
                  onChange(next);
                }
              }}
              className="w-full flex items-center gap-2.5 rounded-control border px-3 py-2 text-left text-[14px] font-medium transition-colors"
              style={{
                borderColor: selected ? accentColor : "rgba(128,128,128,0.3)",
                backgroundColor: selected ? "rgba(128,128,128,0.12)" : "transparent",
              }}
            >
              <span className="h-6 w-6 rounded-[4px] border border-current/30 text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                {OPTION_LETTERS[idx] ?? idx + 1}
              </span>
              <span className="flex-1">{opt.label}</span>
              {selected ? <Check className="h-4 w-4 shrink-0" /> : null}
            </button>
          );
        })}
      </div>
    );
  }

  if (question.type === "dropdown") {
    return (
      <select
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="w-full h-10 px-3 rounded-control border border-current/30 bg-transparent text-[15px] focus:outline-none"
      >
        <option value="" className="text-ink bg-surface">
          Select an option...
        </option>
        {question.options.map((opt) => (
          <option key={opt.id} value={opt.id} className="text-ink bg-surface">
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  if (question.type === "yes_no") {
    return (
      <div className="flex gap-2.5">
        {[
          { key: "Y", label: "Yes", val: true },
          { key: "N", label: "No", val: false },
        ].map((item) => {
          const selected = value === item.val;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(item.val)}
              className="flex-1 flex items-center gap-2 rounded-control border px-3 py-2.5 text-[14px] font-medium"
              style={{
                borderColor: selected ? accentColor : "rgba(128,128,128,0.3)",
                backgroundColor: selected ? "rgba(128,128,128,0.12)" : "transparent",
              }}
            >
              <span className="h-6 w-6 rounded-[4px] border border-current/30 text-[11px] font-semibold inline-flex items-center justify-center">
                {item.key}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (question.type === "file_upload") {
    const fileMeta =
      value && typeof value === "object" && !Array.isArray(value)
        ? (value as UploadedFileMeta)
        : null;
    const maxMb = question.settings.max_file_size_mb ?? 10;
    const exts = question.settings.allowed_extensions ?? ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"];

    return (
      <div className="space-y-2.5">
        {fileMeta ? (
          <div className="flex items-center justify-between gap-2 rounded-control border border-current/30 px-3 py-2.5 text-[13px]">
            <span className="truncate font-medium">{fileMeta.filename}</span>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="p-1 opacity-70 hover:opacity-100"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="block rounded-card border-2 border-dashed border-current/30 p-6 text-center cursor-pointer hover:border-current/50 transition-colors">
            <Upload className="h-5 w-5 mx-auto mb-1.5 opacity-75" />
            <span className="block text-[13px] font-medium">Choose a file</span>
            <span className="block text-[11px] opacity-60 mt-1">
              Max {maxMb} MB · {exts.map((e) => `.${e}`).join(", ")}
            </span>
            <input
              type="file"
              accept={exts.map((e) => `.${e}`).join(",")}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                onChange({
                  file_id: `preview-${Date.now()}`,
                  filename: file.name,
                  size_bytes: file.size,
                  content_type: file.type || "application/octet-stream",
                });
              }}
            />
          </label>
        )}
      </div>
    );
  }

  // rating
  const max = Math.min(10, Math.max(3, question.settings.rating_max ?? 5));
  const current = typeof value === "number" ? value : 0;
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: max }, (_, i) => i + 1).map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onChange(num)}
          className="h-10 w-10 rounded-control border inline-flex items-center justify-center"
          style={{
            borderColor: num <= current ? accentColor : "rgba(128,128,128,0.3)",
          }}
          aria-label={`Rate ${num} of ${max}`}
        >
          <Star
            className="h-5 w-5"
            fill={num <= current ? accentColor : "none"}
          />
        </button>
      ))}
    </div>
  );
}
