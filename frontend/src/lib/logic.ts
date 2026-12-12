import type { AnswerValue, LogicRule, QuestionOption, QuestionType } from "@/lib/types";

export interface LogicQuestionLike {
  id: string;
  type: QuestionType;
  options: QuestionOption[];
  logic?: LogicRule[];
}

export function evaluateRuleMatches(
  question: LogicQuestionLike,
  rawValue: AnswerValue | undefined,
  rule: LogicRule
): boolean {
  const op = rule.op;
  const ruleVal = (rule.value ?? "").trim().toLowerCase();

  if (question.type === "multiple_choice" || question.type === "dropdown") {
    const selectedIds: string[] =
      rawValue === null || rawValue === undefined
        ? []
        : Array.isArray(rawValue)
          ? rawValue.map((item) => String(item))
          : [String(rawValue)];

    const optMap = new Map<string, string>(
      question.options.map((opt) => [opt.id, opt.label.trim().toLowerCase()])
    );
    const candidates = selectedIds.map((oid) => ({
      id: oid.trim().toLowerCase(),
      label: optMap.get(oid) ?? "",
    }));

    if (op === "equals") {
      if (!ruleVal) return candidates.length === 0;
      return candidates.some((c) => c.id === ruleVal || c.label === ruleVal);
    }
    if (op === "not_equals") {
      return !candidates.some((c) => c.id === ruleVal || c.label === ruleVal);
    }
    if (op === "contains") {
      return Boolean(ruleVal) && candidates.some((c) => c.label.includes(ruleVal) || c.id.includes(ruleVal));
    }
    return false;
  }

  let valStr = "";
  if (question.type === "yes_no") {
    if (rawValue === true) valStr = "yes";
    else if (rawValue === false) valStr = "no";
    else if (typeof rawValue === "string") {
      const lowered = rawValue.trim().toLowerCase();
      if (["yes", "true", "y", "1"].includes(lowered)) valStr = "yes";
      else if (["no", "false", "n", "0"].includes(lowered)) valStr = "no";
      else valStr = lowered;
    }
  } else if (rawValue !== null && rawValue !== undefined) {
    if (typeof rawValue === "object" && !Array.isArray(rawValue) && "filename" in rawValue) {
      valStr = String((rawValue as { filename?: string }).filename ?? "").trim().toLowerCase();
    } else {
      valStr = String(rawValue).trim().toLowerCase();
    }
  }

  if (op === "equals") return valStr === ruleVal;
  if (op === "not_equals") return valStr !== ruleVal;
  if (op === "contains") return Boolean(ruleVal) && valStr.includes(ruleVal);
  return false;
}

export function evaluateNextQuestionIndex(
  questions: LogicQuestionLike[],
  currentIndex: number,
  rawValue: AnswerValue | undefined
): number | "ending" {
  if (currentIndex < 0 || currentIndex >= questions.length) {
    return "ending";
  }

  const question = questions[currentIndex];
  const rules = question.logic ?? [];

  for (const rule of rules) {
    if (evaluateRuleMatches(question, rawValue, rule)) {
      if (rule.target_type === "ending") {
        return "ending";
      }
      if (rule.target_question_id) {
        const targetIdx = questions.findIndex((q) => q.id === rule.target_question_id);
        if (targetIdx > currentIndex) {
          return targetIdx;
        }
      }
    }
  }

  const nextIdx = currentIndex + 1;
  return nextIdx < questions.length ? nextIdx : "ending";
}

/**
 * Trace the path a respondent takes through the form for the given answers.
 * Mirrors the backend's compute_visited_question_indices so client validation
 * only checks the questions the server will check (skipped ones are ignored).
 */
export function computeVisitedIndices(
  questions: LogicQuestionLike[],
  answers: Record<string, AnswerValue | undefined>
): number[] {
  const visited: number[] = [];
  const seen = new Set<number>();
  let idx: number | "ending" = questions.length > 0 ? 0 : "ending";
  while (idx !== "ending" && idx >= 0 && idx < questions.length && !seen.has(idx)) {
    seen.add(idx);
    visited.push(idx);
    idx = evaluateNextQuestionIndex(questions, idx, answers[questions[idx].id]);
  }
  return visited;
}

/**
 * Progress through the respondent's actual path (0-100).
 * The path is traced from the current answers, so a logic jump that skips questions
 * shortens the denominator, and changing an answer after going back re-plans the rest.
 * Falls back to plain position if the step is somehow off the traced path.
 */
export function computeProgressPercent(
  questions: LogicQuestionLike[],
  answers: Record<string, AnswerValue | undefined>,
  step: number
): number {
  const total = questions.length;
  if (total === 0) return 100;
  if (step < 0) return 0;
  if (step >= total) return 100;
  const path = computeVisitedIndices(questions, answers);
  const pos = path.indexOf(step);
  if (pos === -1) return Math.round(((step + 1) / total) * 100);
  return Math.round(((pos + 1) / path.length) * 100);
}
