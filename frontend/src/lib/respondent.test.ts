import { describe, expect, it } from "vitest";
import {
  isFinalStep,
  moveListItem,
  resolveShortcutAnswer,
  validateFileForQuestion,
} from "@/lib/respondent";
import type { LogicQuestionLike } from "@/lib/logic";

const choice = {
  type: "multiple_choice" as const,
  options: [{ id: "a" }, { id: "b" }, { id: "c" }],
  settings: {},
};

describe("resolveShortcutAnswer", () => {
  it("maps letters to single-choice options and auto-advances", () => {
    expect(resolveShortcutAnswer(choice, "b", undefined)).toEqual({ value: "b", autoAdvance: true });
    expect(resolveShortcutAnswer(choice, "Z", undefined)).toBeNull();
    expect(resolveShortcutAnswer(choice, "Enter", undefined)).toBeNull();
  });

  it("toggles multi-select options without advancing", () => {
    const multi = { ...choice, settings: { allow_multiple: true } };
    expect(resolveShortcutAnswer(multi, "a", ["c"])).toEqual({ value: ["c", "a"], autoAdvance: false });
    expect(resolveShortcutAnswer(multi, "c", ["c", "a"])).toEqual({ value: ["a"], autoAdvance: false });
  });

  it("maps Y/N and rating digits", () => {
    const yesNo = { type: "yes_no" as const, options: [], settings: {} };
    expect(resolveShortcutAnswer(yesNo, "Y", null)?.value).toBe(true);
    expect(resolveShortcutAnswer(yesNo, "n", null)?.value).toBe(false);
    expect(resolveShortcutAnswer(yesNo, "x", null)).toBeNull();

    const rating5 = { type: "rating" as const, options: [], settings: { rating_max: 5 } };
    expect(resolveShortcutAnswer(rating5, "4", null)?.value).toBe(4);
    expect(resolveShortcutAnswer(rating5, "6", null)).toBeNull();
    expect(resolveShortcutAnswer(rating5, "0", null)).toBeNull();

    const rating10 = { type: "rating" as const, options: [], settings: { rating_max: 10 } };
    expect(resolveShortcutAnswer(rating10, "0", null)?.value).toBe(10);
  });

  it("does nothing for text questions", () => {
    expect(resolveShortcutAnswer({ type: "short_text", options: [], settings: {} }, "a", null)).toBeNull();
  });
});

describe("validateFileForQuestion", () => {
  const settings = { allowed_extensions: ["pdf", ".TXT"], max_file_size_mb: 1 };

  it("accepts allowed files within the size limit", () => {
    expect(validateFileForQuestion({ name: "cv.PDF", size: 10 }, settings)).toBeNull();
    expect(validateFileForQuestion({ name: "notes.txt", size: 10 }, settings)).toBeNull();
  });

  it("rejects wrong types, empty files and oversize files", () => {
    expect(validateFileForQuestion({ name: "run.exe", size: 10 }, settings)).toMatch(/not allowed/);
    expect(validateFileForQuestion({ name: "noext", size: 10 }, settings)).toMatch(/unknown/);
    expect(validateFileForQuestion({ name: "a.pdf", size: 0 }, settings)).toMatch(/empty/);
    expect(validateFileForQuestion({ name: "a.pdf", size: 2 * 1024 * 1024 }, settings)).toMatch(/1 MB/);
  });
});

describe("isFinalStep", () => {
  const qs: LogicQuestionLike[] = [
    {
      id: "q0",
      type: "yes_no",
      options: [],
      logic: [{ id: "r", op: "equals", value: "no", target_type: "ending", target_question_id: null }],
    },
    { id: "q1", type: "short_text", options: [] },
  ];

  it("is true on the last question or when a jump ends the form", () => {
    expect(isFinalStep(qs, 1, "x")).toBe(true);
    expect(isFinalStep(qs, 0, false)).toBe(true);
    expect(isFinalStep(qs, 0, true)).toBe(false);
    expect(isFinalStep(qs, -1, null)).toBe(false);
  });
});

describe("moveListItem (choice reordering)", () => {
  const opts = [
    { id: "a", label: "A", position: 0 },
    { id: "b", label: "B", position: 1 },
    { id: "c", label: "C", position: 2 },
  ];

  it("moves items and renumbers positions", () => {
    const down = moveListItem(opts, 0, 1);
    expect(down.map((o) => o.id)).toEqual(["b", "a", "c"]);
    expect(down.map((o) => o.position)).toEqual([0, 1, 2]);
    expect(moveListItem(opts, 2, -1).map((o) => o.id)).toEqual(["a", "c", "b"]);
  });

  it("returns the same array at the edges without mutating input", () => {
    expect(moveListItem(opts, 0, -1)).toBe(opts);
    expect(moveListItem(opts, 2, 1)).toBe(opts);
    moveListItem(opts, 0, 1);
    expect(opts.map((o) => o.id)).toEqual(["a", "b", "c"]);
  });
});
