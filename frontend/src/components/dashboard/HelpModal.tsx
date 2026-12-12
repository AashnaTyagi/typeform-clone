"use client";

import React from "react";
import { ExternalLink } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

export const README_URL = "https://github.com/AashnaTyagi/typeform-clone#readme";

const SHORTCUT_GROUPS: Array<{ title: string; items: Array<{ keys: string[]; action: string }> }> = [
  {
    title: "Filling in a form",
    items: [
      { keys: ["Enter"], action: "Confirm answer and go to the next question" },
      { keys: ["Shift", "Enter"], action: "New line in a long text answer" },
      { keys: ["↑"], action: "Previous question" },
      { keys: ["↓"], action: "Next question" },
      { keys: ["A–Z"], action: "Pick a multiple choice option" },
      { keys: ["Y", "N"], action: "Answer a Yes/No question" },
      { keys: ["1–9"], action: "Pick a rating (0 for 10)" },
    ],
  },
  {
    title: "Builder and workspace",
    items: [
      { keys: ["Enter"], action: "Save the form title while editing" },
      { keys: ["Esc"], action: "Cancel title edit or close a dialog" },
    ],
  },
];

interface HelpModalProps {
  topic: string | null;
  onClose: () => void;
}

export function HelpModal({ topic, onClose }: HelpModalProps): React.ReactElement | null {
  return (
    <Modal
      open={topic !== null}
      onClose={onClose}
      title={topic ?? "Help"}
      description="Community forums, feedback inbox and live support are not available in this build. Here is what helps right now."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5 text-[13px]">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
              {group.title}
            </h3>
            <ul className="divide-y divide-borderSubtle rounded-control border border-borderSubtle">
              {group.items.map((item) => (
                <li
                  key={`${group.title}-${item.action}`}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <span className="text-ink">{item.action}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="min-w-[24px] rounded-[5px] border border-borderSubtle bg-appBg px-1.5 py-0.5 text-center font-sans text-[11px] text-ink-muted"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <a
          href={README_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
        >
          Read the project README
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </Modal>
  );
}
