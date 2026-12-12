"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CornerDownLeft,
  FileText,
  Loader2,
  Search,
  Star,
  Upload,
  X,
} from "lucide-react";
import { APP_NAME, FOOTER_DISCLAIMER } from "@/lib/constants";
import { ApiError, api } from "@/lib/api";
import { evaluateNextQuestionIndex } from "@/lib/logic";
import { getQuestionDefinition } from "@/lib/question-registry";
import { getFontFamilyCss } from "@/lib/theme";
import type {
  AnswerItemInput,
  AnswerValue,
  PublicForm,
  PublicQuestion,
  ThankYouConfig,
  UploadedFileMeta,
} from "@/lib/types";

interface RespondentFlowProps {
  form: PublicForm;
  /** Optional preview mode (no API calls). */
  previewMode?: boolean;
}

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function isNonEmptyValue(val: AnswerValue | undefined): boolean {
  if (val === null || val === undefined) return false;
  if (typeof val === "string") return val.trim().length > 0;
  if (Array.isArray(val)) return val.length > 0;
  return true;
}

export function RespondentFlow({
  form,
  previewMode = false,
}: RespondentFlowProps): React.ReactElement {
  const questions = form.questions;
  const total = questions.length;
  const initialStep = form.welcome_screen.enabled ? -1 : 0;

  const [step, setStep] = useState<number>(initialStep);
  const [history, setHistory] = useState<number[]>([]);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedThankYou, setSubmittedThankYou] = useState<ThankYouConfig | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const responseIdRef = useRef<string | null>(null);
  const startingPromiseRef = useRef<Promise<string | null> | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const isWelcome = step === -1;
  const isThankYou = submittedThankYou !== null || step >= total;
  const currentQuestion: PublicQuestion | null =
    !isWelcome && !isThankYou ? questions[step] ?? null : null;

  const progressPct = useMemo(() => {
    if (total === 0) return 100;
    if (isWelcome) return 0;
    if (isThankYou) return 100;
    return Math.round(((step + 1) / total) * 100);
  }, [total, isWelcome, isThankYou, step]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const persistPartialAnswer = useCallback(
    async (questionId: string, value: AnswerValue): Promise<void> => {
      if (previewMode || submittedThankYou) return;
      const item: AnswerItemInput = { question_id: questionId, value };

      try {
        if (!responseIdRef.current) {
          if (!isNonEmptyValue(value)) return;
          if (!startingPromiseRef.current) {
            startingPromiseRef.current = api.publicForms
              .startResponse(form.slug, [item])
              .then((res) => {
                responseIdRef.current = res.response_id;
                return res.response_id;
              })
              .finally(() => {
                startingPromiseRef.current = null;
              });
          }
          await startingPromiseRef.current;
          return;
        }

        await api.publicForms.saveAnswers(responseIdRef.current, [item]);
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          setLockedNotice("This response has already been submitted and is locked.");
          setSubmittedThankYou(form.thankyou);
          setStep(total);
        }
        // Other transient or partial validation errors surface when advancing/submitting.
      }
    },
    [form.slug, form.thankyou, previewMode, submittedThankYou, total]
  );

  const validateQuestion = useCallback(
    (q: PublicQuestion, val: AnswerValue | undefined): string | null => {
      const def = getQuestionDefinition(q.type);
      return def.validateClient(val ?? null, q.required, q.settings);
    },
    []
  );

  const handleSubmitAll = useCallback(
    async (visitedIndices?: number[]) => {
      if (submittedThankYou || submitting) return;

      const indicesToCheck =
        visitedIndices && visitedIndices.length > 0
          ? visitedIndices
          : questions.map((_, idx) => idx);

      // Client-side pass over the visited path so skipped required questions are not flagged
      for (const i of indicesToCheck) {
        const q = questions[i];
        if (!q) continue;
        const msg = validateQuestion(q, answers[q.id]);
        if (msg) {
          setDirection(i < step ? -1 : 1);
          setStep(i);
          setFieldError(msg);
          return;
        }
      }

      if (previewMode) {
        setDirection(1);
        setSubmittedThankYou(form.thankyou);
        setStep(total);
        return;
      }

      setSubmitting(true);
      setFieldError(null);
      try {
        const visitedIdSet = new Set(
          indicesToCheck.map((i) => questions[i]?.id).filter(Boolean)
        );
        const payloadAnswers: AnswerItemInput[] = questions
          .filter(
            (q) =>
              visitedIdSet.has(q.id) &&
              answers[q.id] !== undefined &&
              isNonEmptyValue(answers[q.id])
          )
          .map((q) => ({ question_id: q.id, value: answers[q.id] ?? null }));

      let respId = responseIdRef.current;
      if (!respId && startingPromiseRef.current) {
        respId = await startingPromiseRef.current;
      }
      if (!respId) {
        const started = await api.publicForms.startResponse(form.slug, payloadAnswers);
        respId = started.response_id;
        responseIdRef.current = respId;
      }

      const result = await api.publicForms.submit(respId, payloadAnswers);
      setDirection(1);
      setSubmittedThankYou(result.thankyou);
      setStep(total);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setLockedNotice("This response was already submitted and cannot be changed.");
          setSubmittedThankYou(form.thankyou);
          setStep(total);
          return;
        }
        const entries = Object.entries(err.fieldErrors);
        if (entries.length > 0) {
          const [badQid, msg] = entries[0];
          const idx = questions.findIndex((q) => q.id === badQid);
          if (idx !== -1) {
            setDirection(idx < step ? -1 : 1);
            setStep(idx);
          }
          setFieldError(msg);
          return;
        }
        setFieldError(err.message);
      } else {
        setFieldError("Could not submit your response. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }, [
    answers,
    form.slug,
    form.thankyou,
    previewMode,
    questions,
    step,
    submittedThankYou,
    submitting,
    total,
    validateQuestion,
  ]);

  const goNext = useCallback(
    (overrideValue?: AnswerValue) => {
      if (submittedThankYou || submitting) return;

      if (isWelcome) {
        setDirection(1);
        setFieldError(null);
        setHistory([]);
        if (total === 0) {
          void handleSubmitAll([]);
        } else {
          setStep(0);
        }
        return;
      }

      if (!currentQuestion) return;

      const valueToCheck =
        overrideValue !== undefined ? overrideValue : answers[currentQuestion.id];
      const freeNav = Boolean(form.settings.free_navigation);
      const nextTarget = evaluateNextQuestionIndex(questions, step, valueToCheck);
      const isFinishing = nextTarget === "ending";

      if (!freeNav || isFinishing) {
        const errMsg = validateQuestion(currentQuestion, valueToCheck);
        if (errMsg) {
          setFieldError(errMsg);
          return;
        }
      }

      setFieldError(null);
      if (overrideValue === undefined && valueToCheck !== undefined) {
        void persistPartialAnswer(currentQuestion.id, valueToCheck);
      }

      if (isFinishing) {
        const path = [...history, step];
        void handleSubmitAll(path);
      } else {
        setDirection(1);
        setHistory((prev) => [...prev, step]);
        setStep(nextTarget);
      }
    },
    [
      answers,
      currentQuestion,
      form.settings.free_navigation,
      handleSubmitAll,
      history,
      isWelcome,
      persistPartialAnswer,
      questions,
      step,
      submittedThankYou,
      submitting,
      total,
      validateQuestion,
    ]
  );

  const goBack = useCallback(() => {
    if (submittedThankYou || submitting) return;
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setFieldError(null);
    setDirection(-1);
    if (history.length > 0) {
      const prevStep = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setStep(prevStep);
      return;
    }
    const minStep = form.welcome_screen.enabled ? -1 : 0;
    setStep((s) => Math.max(minStep, s - 1));
  }, [form.welcome_screen.enabled, history, submittedThankYou, submitting]);

  const updateAnswer = useCallback(
    (question: PublicQuestion, nextVal: AnswerValue, autoAdvance = false) => {
      if (submittedThankYou) return;
      setAnswers((prev) => ({ ...prev, [question.id]: nextVal }));
      setFieldError(null);
      void persistPartialAnswer(question.id, nextVal);

      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }

      if (autoAdvance && step < total - 1) {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          goNext(nextVal);
        }, 260);
      }
    },
    [goNext, persistPartialAnswer, step, submittedThankYou, total]
  );

  const resetForAnotherResponse = () => {
    responseIdRef.current = null;
    startingPromiseRef.current = null;
    setAnswers({});
    setHistory([]);
    setFieldError(null);
    setLockedNotice(null);
    setSubmittedThankYou(null);
    setDirection(-1);
    setStep(form.welcome_screen.enabled ? -1 : 0);
  };

  // Global keyboard shortcuts: Enter, ArrowUp/Down, option keys (A-Z, Y/N, 1-9)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submittedThankYou || submitting) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      const isTextInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const isDropdownOpen = Boolean(target?.closest("[data-dropdown-open='true']"));

      if (e.key === "Enter") {
        if (tag === "TEXTAREA" && e.shiftKey) return;
        if (isDropdownOpen) return;
        e.preventDefault();
        goNext();
        return;
      }

      if (e.key === "ArrowUp" && !isTextInput && !isDropdownOpen) {
        e.preventDefault();
        goBack();
        return;
      }

      if (e.key === "ArrowDown" && !isTextInput && !isDropdownOpen) {
        e.preventDefault();
        goNext();
        return;
      }

      if (isTextInput || !currentQuestion || e.metaKey || e.ctrlKey || e.altKey) return;

      if (currentQuestion.type === "multiple_choice") {
        const keyUpper = e.key.toUpperCase();
        const idx = OPTION_LETTERS.indexOf(keyUpper);
        if (idx >= 0 && idx < currentQuestion.options.length) {
          e.preventDefault();
          const opt = currentQuestion.options[idx];
          const multi = Boolean(currentQuestion.settings.allow_multiple);
          if (!multi) {
            updateAnswer(currentQuestion, opt.id, true);
          } else {
            const curr = answers[currentQuestion.id];
            const list = Array.isArray(curr) ? curr : [];
            const next = list.includes(opt.id)
              ? list.filter((id) => id !== opt.id)
              : [...list, opt.id];
            updateAnswer(currentQuestion, next, false);
          }
        }
      } else if (currentQuestion.type === "yes_no") {
        const lower = e.key.toLowerCase();
        if (lower === "y") {
          e.preventDefault();
          updateAnswer(currentQuestion, true, true);
        } else if (lower === "n") {
          e.preventDefault();
          updateAnswer(currentQuestion, false, true);
        }
      } else if (currentQuestion.type === "rating") {
        const max = Math.min(10, Math.max(3, currentQuestion.settings.rating_max ?? 5));
        const num = e.key === "0" && max === 10 ? 10 : Number(e.key);
        if (Number.isInteger(num) && num >= 1 && num <= max) {
          e.preventDefault();
          updateAnswer(currentQuestion, num, true);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answers, currentQuestion, goBack, goNext, submittedThankYou, submitting, updateAnswer]);

  const { theme, settings, welcome_screen } = form;
  const thankyou = submittedThankYou ?? form.thankyou;

  return (
    <div
      className="min-h-screen flex flex-col justify-between transition-colors"
      style={{
        backgroundColor: theme.bg_color,
        color: theme.text_color,
        fontFamily: getFontFamilyCss(theme.font_family),
      }}
    >
      {/* Top Progress Bar */}
      {settings.show_progress_bar ? (
        <div
          className="fixed top-0 left-0 right-0 h-1 z-30"
          style={{ backgroundColor: "rgba(128, 128, 128, 0.16)" }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
        >
          <motion.div
            className="h-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            style={{ backgroundColor: theme.accent_color }}
          />
        </div>
      ) : null}

      {/* Main Centered Stage */}
      <main className="flex-1 flex items-center justify-center px-5 sm:px-10 py-14">
        <div className="w-full max-w-[680px]">
          <AnimatePresence mode="wait" initial={false}>
            {isWelcome ? (
              <motion.section
                key="welcome"
                initial={{ opacity: 0, y: direction * 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: direction * -24 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="text-center space-y-5"
              >
                <h1 className="text-[30px] sm:text-[38px] font-semibold tracking-tight leading-tight">
                  {welcome_screen.title || form.title}
                </h1>
                {welcome_screen.description ? (
                  <p className="text-[16px] sm:text-[18px] opacity-75 max-w-xl mx-auto leading-relaxed">
                    {welcome_screen.description}
                  </p>
                ) : null}
                <div className="pt-3 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => goNext()}
                    className="inline-flex items-center gap-2 rounded-control px-7 py-3 text-[15px] font-semibold shadow-soft hover:opacity-90 transition-opacity"
                    style={{
                      backgroundColor: theme.button_color,
                      color: theme.button_text_color,
                    }}
                  >
                    <span>{welcome_screen.button_text || "Get started"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[12px] opacity-60">
                    press <strong>Enter</strong>
                    <CornerDownLeft className="h-3 w-3" />
                  </span>
                </div>
              </motion.section>
            ) : isThankYou ? (
              <motion.section
                key="thankyou"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.26, ease: "easeOut" }}
                className="text-center space-y-5"
              >
                <div
                  className="mx-auto h-12 w-12 rounded-full inline-flex items-center justify-center"
                  style={{
                    backgroundColor: "rgba(128, 128, 128, 0.14)",
                    color: theme.accent_color,
                  }}
                >
                  <Check className="h-6 w-6" />
                </div>
                <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight leading-tight">
                  {thankyou.title}
                </h1>
                {thankyou.description ? (
                  <p className="text-[16px] sm:text-[18px] opacity-75 max-w-lg mx-auto leading-relaxed">
                    {thankyou.description}
                  </p>
                ) : null}
                {lockedNotice ? (
                  <p className="text-[13px] opacity-70">{lockedNotice}</p>
                ) : null}
                {thankyou.show_button ? (
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={resetForAnotherResponse}
                      className="inline-flex items-center gap-2 rounded-control px-6 py-2.5 text-[14px] font-semibold hover:opacity-90 transition-opacity"
                      style={{
                        backgroundColor: theme.button_color,
                        color: theme.button_text_color,
                      }}
                    >
                      {thankyou.button_text || "Submit another response"}
                    </button>
                  </div>
                ) : null}
              </motion.section>
            ) : currentQuestion ? (
              <motion.section
                key={currentQuestion.id}
                initial={{ opacity: 0, y: direction * 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: direction * -28 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="space-y-6"
              >
                <div className="flex items-start gap-3">
                  {settings.show_question_number ? (
                    <span
                      className="mt-1.5 inline-flex items-center gap-1 text-[14px] font-semibold shrink-0 tabular-nums"
                      style={{ color: theme.accent_color }}
                    >
                      <span>{step + 1}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  ) : null}

                  <div className="space-y-1.5">
                    <h2 className="text-[22px] sm:text-[26px] font-medium leading-snug">
                      {currentQuestion.title}
                      {currentQuestion.required ? (
                        <span style={{ color: theme.accent_color }} aria-hidden="true">
                          {" "}
                          *
                        </span>
                      ) : null}
                    </h2>
                    {currentQuestion.description &&
                    currentQuestion.settings.show_description !== false ? (
                      <p className="text-[15px] opacity-70 leading-relaxed">
                        {currentQuestion.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className={settings.show_question_number ? "pl-0 sm:pl-7 space-y-5" : "space-y-5"}>
                  <RespondentQuestionInput
                    question={currentQuestion}
                    slug={form.slug}
                    previewMode={previewMode}
                    value={answers[currentQuestion.id] ?? null}
                    accentColor={theme.accent_color}
                    onError={(msg) => setFieldError(msg)}
                    onChange={(val, autoAdvance) =>
                      updateAnswer(currentQuestion, val, autoAdvance)
                    }
                  />

                  {fieldError ? (
                    <div
                      role="alert"
                      className="inline-flex items-center gap-2 rounded-control bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-[13px] text-red-500 font-medium"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{fieldError}</span>
                    </div>
                  ) : null}

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => goNext()}
                      className="inline-flex items-center gap-2 rounded-control px-5 py-2.5 text-[15px] font-semibold shadow-soft hover:opacity-90 disabled:opacity-60 transition-opacity"
                      style={{
                        backgroundColor: theme.button_color,
                        color: theme.button_text_color,
                      }}
                    >
                      <span>
                        {submitting
                          ? "Submitting..."
                          : step === total - 1
                            ? "Submit"
                            : settings.confirm_button_text || "OK"}
                      </span>
                      <Check className="h-4 w-4" />
                    </button>

                    <span className="hidden sm:inline-flex items-center gap-1 text-[12px] opacity-60">
                      press <strong>Enter</strong>
                      <CornerDownLeft className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </motion.section>
            ) : null}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Controls + Required Public Footer */}
      <footer className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px]">
        <span className="opacity-65">
          {APP_NAME} · {FOOTER_DISCLAIMER}
        </span>

        <div className="flex items-center gap-2 ml-auto">
          {settings.show_navigation_arrows && !isThankYou ? (
            <div className="inline-flex items-center rounded-control border border-current/25 overflow-hidden opacity-80">
              <button
                type="button"
                onClick={goBack}
                disabled={step <= (welcome_screen.enabled ? -1 : 0)}
                aria-label="Previous question"
                className="h-8 w-8 inline-flex items-center justify-center hover:bg-current/10 disabled:opacity-30 transition-colors"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <span className="h-4 w-px bg-current/20" />
              <button
                type="button"
                onClick={() => goNext()}
                aria-label="Next question"
                className="h-8 w-8 inline-flex items-center justify-center hover:bg-current/10 transition-colors"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {!settings.hide_branding ? (
            <span
              className="h-8 px-3 rounded-control inline-flex items-center gap-1.5 text-[11px] font-medium shadow-soft"
              style={{
                backgroundColor: theme.button_color,
                color: theme.button_text_color,
              }}
            >
              <span className="opacity-80">Powered by</span>
              <strong className="font-semibold">{APP_NAME}</strong>
            </span>
          ) : null}
        </div>
      </footer>
    </div>
  );
}

function RespondentQuestionInput({
  question,
  slug,
  previewMode,
  value,
  accentColor,
  onError,
  onChange,
}: {
  question: PublicQuestion;
  slug: string;
  previewMode: boolean;
  value: AnswerValue;
  accentColor: string;
  onError: (msg: string) => void;
  onChange: (val: AnswerValue, autoAdvance?: boolean) => void;
}): React.ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dropdownQuery, setDropdownQuery] = useState("");
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [uploadingFile, setUploadingFile] = useState<boolean>(false);

  useEffect(() => {
    setDropdownOpen(false);
    setDropdownQuery("");
    const timer = window.setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
      if (textareaRef.current) textareaRef.current.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [question.id]);

  if (question.type === "short_text" || question.type === "email" || question.type === "number") {
    return (
      <input
        ref={inputRef}
        type={question.type === "number" ? "number" : question.type === "email" ? "email" : "text"}
        value={typeof value === "string" || typeof value === "number" ? String(value) : ""}
        onChange={(e) => {
          if (question.type === "number") {
            onChange(e.target.value === "" ? null : Number(e.target.value), false);
          } else {
            onChange(e.target.value, false);
          }
        }}
        placeholder={question.settings.placeholder ?? "Type your answer here..."}
        className="w-full bg-transparent border-b-2 border-current/30 focus:border-current py-2.5 text-[20px] sm:text-[22px] placeholder:opacity-40 focus:outline-none transition-colors"
      />
    );
  }

  if (question.type === "long_text") {
    return (
      <div className="space-y-1.5">
        <textarea
          ref={textareaRef}
          rows={3}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value, false)}
          placeholder={question.settings.placeholder ?? "Type your answer here..."}
          className="w-full bg-transparent border-b-2 border-current/30 focus:border-current py-2 text-[18px] placeholder:opacity-40 resize-y focus:outline-none transition-colors"
        />
        <p className="text-[12px] opacity-55">Shift + Enter to make a line break</p>
      </div>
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
      <div className="space-y-2.5">
        {multi ? (
          <p className="text-[12px] opacity-65">Choose as many as you like</p>
        ) : null}
        <div className="space-y-2">
          {question.options.map((opt, idx) => {
            const selected = selectedList.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (!multi) {
                    onChange(opt.id, true);
                  } else {
                    const next = selected
                      ? selectedList.filter((id) => id !== opt.id)
                      : [...selectedList, opt.id];
                    onChange(next, false);
                  }
                }}
                className="w-full max-w-md flex items-center gap-3 rounded-control border px-3.5 py-2.5 text-left text-[15px] font-medium transition-all hover:translate-x-0.5"
                style={{
                  borderColor: selected ? accentColor : "rgba(128, 128, 128, 0.35)",
                  backgroundColor: selected
                    ? "rgba(128, 128, 128, 0.14)"
                    : "rgba(128, 128, 128, 0.04)",
                }}
              >
                <span
                  className="h-6 w-6 rounded-[4px] border text-[12px] font-semibold inline-flex items-center justify-center shrink-0"
                  style={{
                    borderColor: selected ? accentColor : "rgba(128, 128, 128, 0.4)",
                    backgroundColor: selected ? accentColor : "transparent",
                    color: selected ? "#FFFFFF" : "inherit",
                  }}
                >
                  {OPTION_LETTERS[idx] ?? idx + 1}
                </span>
                <span className="flex-1">{opt.label}</span>
                {selected ? <Check className="h-4 w-4 shrink-0" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (question.type === "dropdown") {
    const selectedOpt = question.options.find((o) => o.id === value) ?? null;
    const filtered = question.options.filter((o) =>
      o.label.toLowerCase().includes(dropdownQuery.trim().toLowerCase())
    );

    return (
      <div className="relative max-w-md" data-dropdown-open={dropdownOpen ? "true" : "false"}>
        <button
          type="button"
          onClick={() => setDropdownOpen((o) => !o)}
          aria-expanded={dropdownOpen}
          className="w-full flex items-center justify-between gap-2 border-b-2 border-current/35 py-2.5 text-left text-[18px] focus:outline-none"
        >
          <span className={selectedOpt ? "" : "opacity-45"}>
            {selectedOpt ? selectedOpt.label : "Type or select an option"}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {dropdownOpen ? (
          <div className="mt-2 rounded-card border border-borderSubtle bg-surface text-ink shadow-popover overflow-hidden z-20">
            <div className="px-3 py-2 border-b border-borderSubtle flex items-center gap-2">
              <Search className="h-4 w-4 text-ink-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={dropdownQuery}
                onChange={(e) => setDropdownQuery(e.target.value)}
                placeholder="Search options..."
                className="w-full text-[14px] text-ink bg-transparent focus:outline-none"
              />
            </div>
            <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
              {filtered.length === 0 ? (
                <p className="px-3 py-2 text-[13px] text-ink-muted">No matching options</p>
              ) : (
                filtered.map((opt) => {
                  const active = opt.id === value;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onChange(opt.id, true);
                        setDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-control text-left text-[14px] flex items-center justify-between transition-colors ${
                        active ? "bg-appBg font-semibold" : "hover:bg-appBg/70"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active ? <Check className="h-4 w-4 text-primary" /> : null}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (question.type === "yes_no") {
    return (
      <div className="flex flex-col sm:flex-row gap-3 max-w-md">
        {[
          { key: "Y", label: "Yes", val: true },
          { key: "N", label: "No", val: false },
        ].map((item) => {
          const selected = value === item.val;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(item.val, true)}
              className="flex-1 flex items-center gap-3 rounded-control border px-4 py-3 text-[15px] font-medium transition-all"
              style={{
                borderColor: selected ? accentColor : "rgba(128, 128, 128, 0.35)",
                backgroundColor: selected
                  ? "rgba(128, 128, 128, 0.14)"
                  : "rgba(128, 128, 128, 0.04)",
              }}
            >
              <span
                className="h-6 w-6 rounded-[4px] border text-[12px] font-semibold inline-flex items-center justify-center shrink-0"
                style={{
                  borderColor: selected ? accentColor : "rgba(128, 128, 128, 0.4)",
                  backgroundColor: selected ? accentColor : "transparent",
                  color: selected ? "#FFFFFF" : "inherit",
                }}
              >
                {item.key}
              </span>
              <span>{item.label}</span>
              {selected ? <Check className="h-4 w-4 ml-auto" /> : null}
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
    const maxMb = Math.max(1, Math.min(25, question.settings.max_file_size_mb ?? 10));
    const allowedExts = (
      question.settings.allowed_extensions ?? ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"]
    ).map((e) => e.trim().toLowerCase().replace(/^\./, ""));

    const handleFilePicked = async (file: File | undefined) => {
      if (!file) return;
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ext || !allowedExts.includes(ext)) {
        onError(
          `File type '.${ext || "unknown"}' is not allowed. Allowed: ${allowedExts.map((e) => `.${e}`).join(", ")}`
        );
        return;
      }
      if (file.size === 0) {
        onError("Uploaded file cannot be empty.");
        return;
      }
      if (file.size > maxMb * 1024 * 1024) {
        onError(`File exceeds the ${maxMb} MB size limit.`);
        return;
      }

      if (previewMode) {
        onChange(
          {
            file_id: `preview-${Date.now()}`,
            filename: file.name,
            size_bytes: file.size,
            content_type: file.type || "application/octet-stream",
          },
          false
        );
        return;
      }

      setUploadingFile(true);
      try {
        const uploaded = await api.publicForms.uploadFile(slug, question.id, file);
        onChange(uploaded, false);
      } catch (err) {
        onError(err instanceof ApiError ? err.message : "File upload failed.");
      } finally {
        setUploadingFile(false);
      }
    };

    const formatSize = (bytes: number): string => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
      <div className="max-w-md space-y-3">
        {fileMeta ? (
          <div
            className="flex items-center justify-between gap-3 rounded-control border px-4 py-3"
            style={{
              borderColor: accentColor,
              backgroundColor: "rgba(128, 128, 128, 0.08)",
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="h-5 w-5 shrink-0" style={{ color: accentColor }} />
              <div className="min-w-0">
                <p className="text-[14px] font-medium truncate">{fileMeta.filename}</p>
                <p className="text-[11px] opacity-65 tabular-nums">
                  {formatSize(fileMeta.size_bytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChange(null, false)}
              aria-label="Remove uploaded file"
              className="p-1.5 rounded-control opacity-70 hover:opacity-100 hover:bg-current/10 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label
            className="block rounded-card border-2 border-dashed border-current/35 hover:border-current/60 px-6 py-8 text-center cursor-pointer transition-colors"
            style={{ backgroundColor: "rgba(128, 128, 128, 0.04)" }}
          >
            {uploadingFile ? (
              <Loader2 className="h-6 w-6 mx-auto mb-2 animate-spin" style={{ color: accentColor }} />
            ) : (
              <Upload className="h-6 w-6 mx-auto mb-2 opacity-75" />
            )}
            <span className="block text-[15px] font-medium">
              {uploadingFile ? "Uploading file..." : "Choose a file to upload"}
            </span>
            <span className="block text-[12px] opacity-60 mt-1">
              Max {maxMb} MB · {allowedExts.map((e) => `.${e}`).join(", ")}
            </span>
            <input
              type="file"
              disabled={uploadingFile}
              accept={allowedExts.map((e) => `.${e}`).join(",")}
              className="sr-only"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                e.target.value = "";
                void handleFilePicked(picked);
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
  const displayValue = hoverRating > 0 ? hoverRating : current;

  return (
    <div
      className="flex flex-wrap gap-2.5"
      onMouseLeave={() => setHoverRating(0)}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((num) => {
        const filled = num <= displayValue;
        return (
          <button
            key={num}
            type="button"
            onMouseEnter={() => setHoverRating(num)}
            onClick={() => onChange(num, true)}
            aria-label={`Rate ${num} of ${max}`}
            className="h-12 w-12 rounded-control border flex flex-col items-center justify-center gap-0.5 transition-transform hover:scale-105"
            style={{
              borderColor: filled ? accentColor : "rgba(128, 128, 128, 0.35)",
              backgroundColor: num <= current ? "rgba(128, 128, 128, 0.12)" : "transparent",
            }}
          >
            <Star
              className="h-5 w-5"
              style={{ color: filled ? accentColor : "currentColor" }}
              fill={filled ? accentColor : "none"}
            />
            <span className="text-[10px] opacity-65 tabular-nums">{num}</span>
          </button>
        );
      })}
    </div>
  );
}
