"use client";

import React, { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/ToastProvider";
import type { FormSettingsConfig } from "@/lib/types";

interface FormSettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: FormSettingsConfig;
  onSave: (nextSettings: FormSettingsConfig) => Promise<void>;
}

type SettingsSection = "general" | "access" | "language";

export function FormSettingsModal({
  open,
  onClose,
  settings,
  onSave,
}: FormSettingsModalProps): React.ReactElement {
  const { comingSoon } = useToast();
  const [section, setSection] = useState<SettingsSection>("general");
  const [draft, setDraft] = useState<FormSettingsConfig>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(settings);
      setSection("general");
    }
  }, [open, settings]);

  const handleSave = async () => {
    const cleanedConfirm = draft.confirm_button_text.trim() || "OK";
    setSaving(true);
    try {
      await onSave({ ...draft, confirm_button_text: cleanedConfirm });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Form settings" maxWidthClass="max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-6 pt-1 min-h-[340px]">
        {/* Left Navigation */}
        <nav className="space-y-1">
          {(
            [
              { id: "general", label: "General" },
              { id: "access", label: "Access & Scheduling" },
              { id: "language", label: "Language" },
            ] as Array<{ id: SettingsSection; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`w-full px-3 py-2 rounded-control text-left text-[13px] font-medium border transition-colors ${
                section === item.id
                  ? "border-ink text-ink bg-surface"
                  : "border-transparent text-ink-muted hover:text-ink hover:bg-appBg"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Section Content */}
        <div className="flex flex-col justify-between">
          {section === "general" ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-[14px] font-semibold text-ink mb-3">Display</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-ink">Navigation arrows</span>
                    <Toggle
                      checked={draft.show_navigation_arrows}
                      onChange={(checked) =>
                        setDraft((prev) => ({ ...prev, show_navigation_arrows: checked }))
                      }
                      label="Navigation arrows"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-ink">Progress bar</span>
                    <Toggle
                      checked={draft.show_progress_bar}
                      onChange={(checked) =>
                        setDraft((prev) => ({ ...prev, show_progress_bar: checked }))
                      }
                      label="Progress bar"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-ink">Question number</span>
                    <Toggle
                      checked={draft.show_question_number}
                      onChange={(checked) =>
                        setDraft((prev) => ({ ...prev, show_question_number: checked }))
                      }
                      label="Question number"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-borderSubtle space-y-3">
                <h3 className="text-[14px] font-semibold text-ink">Preferences</h3>
                {[
                  "Hide TypeForm branding",
                  "Free form navigation",
                  "Cookie consent banner",
                ].map((label) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-[13px] text-ink-muted">{label}</span>
                    <Toggle
                      checked={false}
                      onChange={() => comingSoon(label)}
                      label={label}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : section === "access" ? (
            <div className="space-y-4">
              <div className="rounded-control border border-[#D4E3F6] bg-[#F5F9FF] px-3.5 py-2.5 flex items-center gap-2.5 text-[13px] text-ink">
                <Lock className="h-4 w-4 text-[#3E6EA6] shrink-0" />
                <span>Manage availability via Publish / Unpublish in the top bar.</span>
              </div>

              <div className="space-y-3 pt-1">
                {[
                  "Schedule a close date",
                  "Set a response limit",
                  "Show custom closed message",
                ].map((label) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-[13px] text-ink-muted">{label}</span>
                    <Toggle
                      checked={false}
                      onChange={() => comingSoon(label)}
                      label={label}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-[14px] font-semibold text-ink">System messages</h3>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="confirm-btn-text" className="text-[13px] text-ink">
                    Button to confirm answer
                  </label>
                  <span className="text-[11px] text-ink-subtle tabular-nums">
                    {draft.confirm_button_text.length}/40
                  </span>
                </div>
                <input
                  id="confirm-btn-text"
                  type="text"
                  maxLength={40}
                  value={draft.confirm_button_text}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, confirm_button_text: e.target.value }))
                  }
                  className="w-full h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
                />
              </div>

              <div className="pt-2 border-t border-borderSubtle flex items-center justify-between">
                <span className="text-[13px] text-ink-muted">Form language (English)</span>
                <button
                  type="button"
                  onClick={() => comingSoon("Multi-language translations")}
                  className="text-[12px] font-medium text-primary hover:underline"
                >
                  Change language
                </button>
              </div>
            </div>
          )}

          <div className="pt-6 mt-6 border-t border-borderSubtle flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => void handleSave()} loading={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
