import { describe, expect, it } from "vitest";
import {
  computeProgressPercent,
  computeVisitedIndices,
  evaluateNextQuestionIndex,
  type LogicQuestionLike,
} from "@/lib/logic";

// q0 (yes/no): "no" jumps to q2.  q2 (choice): "Stop" ends the form.
const questions: LogicQuestionLike[] = [
  {
    id: "q0",
    type: "yes_no",
    options: [],
    logic: [
      { id: "r1", op: "equals", value: "no", target_type: "question", target_question_id: "q2" },
    ],
  },
  { id: "q1", type: "short_text", options: [], logic: [] },
  {
    id: "q2",
    type: "multiple_choice",
    options: [
      { id: "stop", label: "Stop", position: 0 },
      { id: "go", label: "Go", position: 1 },
    ],
    logic: [{ id: "r2", op: "equals", value: "stop", target_type: "ending", target_question_id: null }],
  },
  { id: "q3", type: "short_text", options: [], logic: [] },
];

describe("evaluateNextQuestionIndex", () => {
  it("follows a matching jump and falls through otherwise", () => {
    expect(evaluateNextQuestionIndex(questions, 0, false)).toBe(2);
    expect(evaluateNextQuestionIndex(questions, 0, true)).toBe(1);
    expect(evaluateNextQuestionIndex(questions, 2, "stop")).toBe("ending");
    expect(evaluateNextQuestionIndex(questions, 2, "go")).toBe(3);
    expect(evaluateNextQuestionIndex(questions, 3, "x")).toBe("ending");
  });

  it("matches choice rules by option label, case-insensitively", () => {
    expect(evaluateNextQuestionIndex(questions, 2, ["STOP".toLowerCase()])).toBe("ending");
  });
});

describe("computeVisitedIndices", () => {
  it("traces the full path when nothing branches", () => {
    expect(computeVisitedIndices(questions, {})).toEqual([0, 1, 2, 3]);
  });

  it("omits questions skipped by a jump", () => {
    expect(computeVisitedIndices(questions, { q0: false })).toEqual([0, 2, 3]);
    expect(computeVisitedIndices(questions, { q0: false, q2: "stop" })).toEqual([0, 2]);
  });

  it("re-plans when an earlier answer changes (back navigation)", () => {
    const before = computeVisitedIndices(questions, { q0: false, q2: "go" });
    const after = computeVisitedIndices(questions, { q0: true, q2: "go" });
    expect(before).toEqual([0, 2, 3]);
    expect(after).toEqual([0, 1, 2, 3]);
  });

  it("ignores answers left over on a branch that is no longer taken", () => {
    // q1 was answered on an earlier path, then q0 changed to "no".
    expect(computeVisitedIndices(questions, { q0: false, q1: "old" })).toEqual([0, 2, 3]);
  });

  it("returns an empty path for an empty form", () => {
    expect(computeVisitedIndices([], {})).toEqual([]);
  });
});

describe("computeProgressPercent", () => {
  it("uses the branching path, not the raw question index", () => {
    // Linear: q2 is 3rd of 4.
    expect(computeProgressPercent(questions, {}, 2)).toBe(75);
    // After "no" on q0 the path is q0, q2, q3: q2 is 2nd of 3.
    expect(computeProgressPercent(questions, { q0: false }, 2)).toBe(67);
    // Choosing "Stop" makes q2 the last step.
    expect(computeProgressPercent(questions, { q0: false, q2: "stop" }, 2)).toBe(100);
  });

  it("updates when an earlier answer changes", () => {
    expect(computeProgressPercent(questions, { q0: false }, 0)).toBe(33);
    expect(computeProgressPercent(questions, { q0: true }, 0)).toBe(25);
  });

  it("handles welcome, thank-you, empty forms and off-path steps", () => {
    expect(computeProgressPercent(questions, {}, -1)).toBe(0);
    expect(computeProgressPercent(questions, {}, 4)).toBe(100);
    expect(computeProgressPercent([], {}, 0)).toBe(100);
    // q1 is off the path after "no"; fall back to position (2 of 4).
    expect(computeProgressPercent(questions, { q0: false }, 1)).toBe(50);
  });
});
