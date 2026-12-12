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
