import { evaluateNextQuestionIndex, type LogicQuestionLike } from "@/lib/logic";
import type { AnswerValue, QuestionSettings } from "@/lib/types";

/**
 * Shared respondent behaviour used by both the public RespondentFlow and the builder
 * preview, so the preview cannot drift from what respondents actually experience.
 */

export const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const DEFAULT_ALLOWED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"];

interface ShortcutQuestion {
  type: LogicQuestionLike["type"];
  options: Array<{ id: string }>;
  settings: QuestionSettings;
}

export interface ShortcutResult {
  value: AnswerValue;
  /** Single-pick answers advance automatically, like Typeform. */
  autoAdvance: boolean;
}

/**
 * Map a key press to an answer: A–Z for choices, Y/N for yes/no, 1–9 (0 = 10) for ratings.
 * Returns null when the key does not answer the current question.
 */
export function resolveShortcutAnswer(
  question: ShortcutQuestion,
  key: string,
  current: AnswerValue | undefined
): ShortcutResult | null {
  if (question.type === "multiple_choice") {
    const idx = OPTION_LETTERS.indexOf(key.toUpperCase());
    if (key.length !== 1 || idx < 0 || idx >= question.options.length) return null;
    const optId = question.options[idx].id;
    if (!question.settings.allow_multiple) {
      return { value: optId, autoAdvance: true };
    }
    const list = Array.isArray(current) ? current : [];
    const next = list.includes(optId) ? list.filter((id) => id !== optId) : [...list, optId];
    return { value: next, autoAdvance: false };
  }

  if (question.type === "yes_no") {
    const lower = key.toLowerCase();
    if (lower === "y") return { value: true, autoAdvance: true };
    if (lower === "n") return { value: false, autoAdvance: true };
    return null;
  }

  if (question.type === "rating") {
    const max = Math.min(10, Math.max(3, question.settings.rating_max ?? 5));
    const num = key === "0" && max === 10 ? 10 : Number(key);
    if (key.length === 1 && Number.isInteger(num) && num >= 1 && num <= max) {
      return { value: num, autoAdvance: true };
    }
    return null;
  }

  return null;
}

/** Client-side file checks that mirror the server's upload validation. */
export function validateFileForQuestion(
  file: { name: string; size: number },
  settings: QuestionSettings
): string | null {
  const maxMb = Math.max(1, Math.min(25, settings.max_file_size_mb ?? 10));
  const allowedExts = (settings.allowed_extensions ?? DEFAULT_ALLOWED_EXTENSIONS).map((e) =>
    e.trim().toLowerCase().replace(/^\./, "")
  );
  const ext = file.name.includes(".") ? (file.name.split(".").pop() ?? "").toLowerCase() : "";
  if (!ext || !allowedExts.includes(ext)) {
    return `File type '.${ext || "unknown"}' is not allowed. Allowed: ${allowedExts
      .map((e) => `.${e}`)
      .join(", ")}`;
  }
  if (file.size === 0) return "Uploaded file cannot be empty.";
  if (file.size > maxMb * 1024 * 1024) return `File exceeds the ${maxMb} MB size limit.`;
  return null;
}

/** True when confirming this question ends the form (last question or a jump to the ending). */
export function isFinalStep(
  questions: LogicQuestionLike[],
  step: number,
  value: AnswerValue | undefined
): boolean {
  if (step < 0 || step >= questions.length) return false;
  return evaluateNextQuestionIndex(questions, step, value) === "ending";
}

/** Move one item up (-1) or down (+1), returning a new array with positions renumbered. */
export function moveListItem<T extends { position: number }>(
  items: T[],
  index: number,
  delta: -1 | 1
): T[] {
  const target = index + delta;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) {
    return items;
  }
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next.map((item, i) => ({ ...item, position: i }));
}
