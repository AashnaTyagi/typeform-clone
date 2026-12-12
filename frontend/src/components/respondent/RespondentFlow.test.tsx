import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicForm, PublicQuestion } from "@/lib/types";

// Render motion components as plain elements so transitions don't keep old steps mounted.
vi.mock("framer-motion", () => {
  const strip = (props: Record<string, unknown>) => {
    const rest = { ...props };
    for (const key of ["initial", "animate", "exit", "transition"]) delete rest[key];
    return rest;
  };
  // Cache one component per tag: a new component type each render would remount the tree.
  const cache = new Map<string, React.ElementType>();
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        if (!cache.has(tag)) {
          const Plain = React.forwardRef<HTMLElement, Record<string, unknown>>((props, ref) =>
            React.createElement(tag, { ...strip(props), ref })
          );
          Plain.displayName = `motion.${tag}`;
          cache.set(tag, Plain);
        }
        return cache.get(tag);
      },
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

const apiMock = vi.hoisted(() => ({
  startResponse: vi.fn(),
  saveAnswers: vi.fn(),
  submit: vi.fn(),
  uploadFile: vi.fn(),
}));

vi.mock("@/lib/api", () => {
  class ApiError extends Error {
    status: number;
    fieldErrors: Record<string, string>;
    constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
      super(message);
      this.status = status;
      this.fieldErrors = fieldErrors;
    }
  }
  return { ApiError, api: { publicForms: apiMock } };
});

import { RespondentFlow } from "@/components/respondent/RespondentFlow";

function q(partial: Partial<PublicQuestion> & Pick<PublicQuestion, "id" | "type" | "title">): PublicQuestion {
  return {
    description: null,
    required: false,
    position: 0,
    settings: {},
    logic: [],
    options: [],
    ...partial,
  };
}

function makeForm(questions: PublicQuestion[], settings: Partial<PublicForm["settings"]> = {}): PublicForm {
  return {
    id: "form-1",
    slug: "test-form",
    title: "Test form",
    theme: {
      bg_color: "#FFFFFF",
      text_color: "#2A222B",
      accent_color: "#3C323E",
      button_color: "#3C323E",
      button_text_color: "#FFFFFF",
      font_family: "Inter",
    },
    welcome_screen: { enabled: false, title: "Welcome", description: "", button_text: "Start" },
    thankyou: { title: "Thanks!", description: "", button_text: "Again", show_button: false },
    settings: {
      show_progress_bar: true,
      show_navigation_arrows: true,
      show_question_number: true,
      confirm_button_text: "OK",
      free_navigation: false,
      ...settings,
    },
    questions: questions.map((item, idx) => ({ ...item, position: idx })),
  };
}

// q0 Yes/No: "No" jumps to q2.  q1 is required.  q2 Yes/No: "No" ends the form.  q3 required.
const branchingQuestions = [
  q({
    id: "q0",
    type: "yes_no",
    title: "Do you have a team?",
    logic: [{ id: "r0", op: "equals", value: "no", target_type: "question", target_question_id: "q2" }],
  }),
  q({ id: "q1", type: "short_text", title: "Team name", required: true }),
  q({
    id: "q2",
    type: "yes_no",
    title: "Continue?",
    logic: [{ id: "r2", op: "equals", value: "no", target_type: "ending", target_question_id: null }],
  }),
  q({ id: "q3", type: "short_text", title: "Anything else?", required: true }),
];

const progress = () => Number(screen.getByRole("progressbar").getAttribute("aria-valuenow"));
const heading = (text: string) => screen.findByRole("heading", { name: new RegExp(text) });

beforeEach(() => {
  apiMock.startResponse.mockResolvedValue({ response_id: "resp-1", started_at: "", saved_question_ids: [] });
  apiMock.saveAnswers.mockResolvedValue({ response_id: "resp-1", saved_question_ids: [] });
  apiMock.submit.mockResolvedValue({
    response_id: "resp-1",
    submitted_at: "",
    thankyou: { title: "Thanks!", description: "", button_text: "Again", show_button: false },
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("RespondentFlow", () => {
  it("blocks a required question until it is answered", async () => {
    render(<RespondentFlow form={makeForm([q({ id: "a", type: "short_text", title: "Your name", required: true })])} />);
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    expect((await screen.findByRole("alert")).textContent).toContain("Please fill this in");
    expect(apiMock.submit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByRole("textbox", { name: "Your name" }), { target: { value: "Asha" } });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    await heading("Thanks!");
    expect(apiMock.submit).toHaveBeenCalledWith("resp-1", [{ question_id: "a", value: "Asha" }]);
  });

  it("skips a required question on a branch that was not taken", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    fireEvent.click(screen.getByRole("button", { name: /^N\s*No/ }));
    // Auto-advance jumps straight to q2, skipping required q1.
    await heading("Continue?");
    fireEvent.click(screen.getByRole("button", { name: /^Y\s*Yes/ }));
    await heading("Anything else?");
    fireEvent.change(screen.getByRole("textbox", { name: "Anything else?" }), { target: { value: "Done" } });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));

    await heading("Thanks!");
    const sent = apiMock.submit.mock.calls[0][1] as Array<{ question_id: string }>;
    expect(sent.map((a) => a.question_id)).toEqual(["q0", "q2", "q3"]);
  });

  it("submits with the fresh answer when an auto-advanced choice jumps to the ending", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    fireEvent.click(screen.getByRole("button", { name: /^N\s*No/ }));
    await heading("Continue?");
    // "No" on q2 ends the form via a logic jump; the stale-closure bug reported it as unanswered.
    fireEvent.click(screen.getByRole("button", { name: /^N\s*No/ }));

    await heading("Thanks!");
    expect(screen.queryByRole("alert")).toBeNull();
    const sent = apiMock.submit.mock.calls[0][1] as Array<{ question_id: string; value: unknown }>;
    expect(sent).toEqual([
      { question_id: "q0", value: false },
      { question_id: "q2", value: false },
    ]);
  });

  it("re-plans the path after going back and changing a branching answer", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    fireEvent.click(screen.getByRole("button", { name: /^N\s*No/ }));
    await heading("Continue?");
    expect(progress()).toBe(67); // q0 -> q2 -> q3: second of three

    fireEvent.click(screen.getByRole("button", { name: "Previous question" }));
    await heading("Do you have a team?");
    fireEvent.click(screen.getByRole("button", { name: /^Y\s*Yes/ }));
    await heading("Team name");
    expect(progress()).toBe(50); // now q0 -> q1 -> q2 -> q3: second of four

    // The newly required q1 must now be answered.
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Please fill this in");
  });

  it("shows path-based progress instead of raw question position", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    expect(progress()).toBe(25);
    fireEvent.click(screen.getByRole("button", { name: /^N\s*No/ }));
    await heading("Continue?");
    expect(progress()).toBe(67);
  });

  it("supports keyboard answering and Enter to advance", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    fireEvent.keyDown(window, { key: "y" });
    await heading("Team name");
    const input = screen.getByRole("textbox", { name: "Team name" });
    fireEvent.change(input, { target: { value: "Rockets" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await heading("Continue?");
  });

  it("lets Enter activate a focused Previous button instead of advancing", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    fireEvent.keyDown(window, { key: "y" });
    await heading("Team name");
    const previous = screen.getByRole("button", { name: "Previous question" });
    previous.focus();
    fireEvent.keyDown(previous, { key: "Enter" });
    // The global handler must not treat this as "next" (which would show a required error).
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("heading", { name: /Team name/ })).toBeTruthy();
  });

  it("with free navigation, defers required checks to the final submit", async () => {
    const form = makeForm(
      [
        q({ id: "a", type: "short_text", title: "First", required: true }),
        q({ id: "b", type: "short_text", title: "Second" }),
      ],
      { free_navigation: true }
    );
    render(<RespondentFlow form={form} />);
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await heading("Second");
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    // Jumps back to the unanswered required question.
    await heading("First");
    expect((screen.getByRole("alert")).textContent).toContain("Please fill this in");
    expect(apiMock.submit).not.toHaveBeenCalled();
  });

  it("marks selected choices with aria-pressed", async () => {
    render(<RespondentFlow form={makeForm(branchingQuestions)} />);
    const yes = screen.getByRole("button", { name: /^Y\s*Yes/ });
    expect(yes.getAttribute("aria-pressed")).toBe("false");
    await act(async () => {
      fireEvent.click(yes);
    });
    await waitFor(() => expect(screen.getByRole("heading", { name: /Team name/ })).toBeTruthy());
  });

  it("makes no API calls in preview mode", async () => {
    render(
      <RespondentFlow
        previewMode
        form={makeForm([q({ id: "a", type: "short_text", title: "Only question", required: true })])}
      />
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Only question" }), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    await heading("Thanks!");
    expect(apiMock.startResponse).not.toHaveBeenCalled();
    expect(apiMock.saveAnswers).not.toHaveBeenCalled();
    expect(apiMock.submit).not.toHaveBeenCalled();
  });
});
