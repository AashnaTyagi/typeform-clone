"use client";

import React, { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/ToastProvider";
import { APP_NAME } from "@/lib/constants";
import type { FormSettingsConfig } from "@/lib/types";

interface FormSettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: FormSettingsConfig;
  onSave: (nextSettings: FormSettingsConfig) => Promise<void>;
}

type SettingsSection = "general" | "access" | "language";

function isoToLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function FormSettingsModal({
  open,
  onClose,
  settings,
  onSave,
}: FormSettingsModalProps): React.ReactElement {
  const { comingSoon } = useToast();
  const [section, setSection] = useState<SettingsSection>("general");
  const [draft, setDraft] = useState<FormSettingsConfig>(settings);
  const [closeDateEnabled, setCloseDateEnabled] = useState<boolean>(false);
  const [closeDateLocal, setCloseDateLocal] = useState<string>("");
  const [limitEnabled, setLimitEnabled] = useState<boolean>(false);
  const [limitValue, setLimitValue] = useState<string>("100");
  const [closedMsgEnabled, setClosedMsgEnabled] = useState<boolean>(false);
  const [closedMsgText, setClosedMsgText] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft({
        ...settings,
        hide_branding: Boolean(settings.hide_branding),
        free_navigation: Boolean(settings.free_navigation),
      });
      setCloseDateEnabled(Boolean(settings.closes_at));
      setCloseDateLocal(isoToLocalInput(settings.closes_at));
      setLimitEnabled(settings.max_responses !== null && settings.max_responses !== undefined);
      setLimitValue(
        settings.max_responses !== null && settings.max_responses !== undefined
          ? String(settings.max_responses)
          : "100"
      );
      setClosedMsgEnabled(Boolean(settings.closed_message));
      setClosedMsgText(settings.closed_message ?? "");
      setSection("general");
    }
  }, [open, settings]);

  const handleSave = async () => {
    const cleanedConfirm = draft.confirm_button_text.trim() || "OK";

    let closesAtIso: string | null = null;
    if (closeDateEnabled && closeDateLocal) {
      const parsed = new Date(closeDateLocal);
      if (!Number.isNaN(parsed.getTime())) {
        closesAtIso = parsed.toISOString();
      }
    }

    let maxResponses: number | null = null;
    if (limitEnabled) {
      const parsedLimit = Math.floor(Number(limitValue));
      if (Number.isFinite(parsedLimit) && parsedLimit >= 1) {
        maxResponses = Math.min(1_000_000, parsedLimit);
      }
    }

    const closedMessage = closedMsgEnabled ? closedMsgText.trim() || null : null;

    setSaving(true);
    try {
      await onSave({
        ...draft,
        confirm_button_text: cleanedConfirm,
        hide_branding: Boolean(draft.hide_branding),
        free_navigation: Boolean(draft.free_navigation),
        closes_at: closesAtIso,
        max_responses: maxResponses,
        closed_message: closedMessage,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Form settings" maxWidthClass="max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-6 pt-1 min-h-[360px]">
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

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[13px] text-ink block">
                      Hide {APP_NAME} branding pill
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      Hides the &ldquo;Powered by {APP_NAME}&rdquo; badge on the respondent screen.
                    </span>
                  </div>
                  <Toggle
                    checked={Boolean(draft.hide_branding)}
                    onChange={(checked) =>
                      setDraft((prev) => ({ ...prev, hide_branding: checked }))
                    }
                    label={`Hide ${APP_NAME} branding`}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[13px] text-ink block">Free form navigation</span>
                    <span className="text-[11px] text-ink-muted">
                      Let respondents browse questions freely and validate on final submit.
                    </span>
                  </div>
                  <Toggle
                    checked={Boolean(draft.free_navigation)}
                    onChange={(checked) =>
                      setDraft((prev) => ({ ...prev, free_navigation: checked }))
                    }
                    label="Free form navigation"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[13px] text-ink-muted block">Cookie consent banner</span>
                    <span className="text-[11px] text-ink-subtle">
                      Respondent pages do not use third-party tracking cookies.
                    </span>
                  </div>
                  <Toggle
                    checked={false}
                    onChange={() => comingSoon("Respondent cookie banner")}
                    label="Cookie consent banner"
                  />
                </div>
              </div>
            </div>
          ) : section === "access" ? (
            <div className="space-y-4">
              <div className="rounded-control border border-[#D4E3F6] bg-[#F5F9FF] dark:border-[#2F4668] dark:bg-[#192334] px-3.5 py-2.5 flex items-center gap-2.5 text-[13px] text-ink">
                <Lock className="h-4 w-4 text-[#3E6EA6] dark:text-[#7FB0E8] shrink-0" />
                <span>
                  Republish after saving access settings so live respondent links enforce them.
                </span>
              </div>

              <div className="space-y-4 pt-1">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-ink">Schedule a close date</span>
                    <Toggle
                      checked={closeDateEnabled}
                      onChange={(checked) => {
                        setCloseDateEnabled(checked);
                        if (checked && !closeDateLocal) {
                          const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
                          setCloseDateLocal(isoToLocalInput(nextWeek.toISOString()));
                        }
                      }}
                      label="Schedule a close date"
                    />
                  </div>
                  {closeDateEnabled ? (
                    <input
                      type="datetime-local"
                      value={closeDateLocal}
                      onChange={(e) => setCloseDateLocal(e.target.value)}
                      aria-label="Close date and time"
                      className="w-full h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
                    />
                  ) : null}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-ink">Set a response limit</span>
                    <Toggle
                      checked={limitEnabled}
                      onChange={(checked) => setLimitEnabled(checked)}
                      label="Set a response limit"
                    />
                  </div>
                  {limitEnabled ? (
                    <input
                      type="number"
                      min={1}
                      max={1000000}
                      value={limitValue}
                      onChange={(e) => setLimitValue(e.target.value)}
                      aria-label="Maximum responses"
                      placeholder="e.g. 100"
                      className="w-full h-9 px-3 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
                    />
                  ) : null}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-ink">Show custom closed message</span>
                    <Toggle
                      checked={closedMsgEnabled}
                      onChange={(checked) => setClosedMsgEnabled(checked)}
                      label="Show custom closed message"
                    />
                  </div>
                  {closedMsgEnabled ? (
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={closedMsgText}
                      onChange={(e) => setClosedMsgText(e.target.value)}
                      placeholder="This form is now closed and no longer accepting responses."
                      aria-label="Custom closed message"
                      className="w-full p-2.5 rounded-control border border-borderSubtle bg-surface text-[13px] text-ink focus:outline-none focus:border-primary/50"
                    />
                  ) : null}
                </div>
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
