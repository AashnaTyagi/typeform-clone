"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  Mail,
  QrCode,
  RefreshCw,
  Send,
  Share2,
} from "lucide-react";
import { BuilderHeader } from "@/components/builder/BuilderHeader";
import { BuilderPreviewModal } from "@/components/builder/BuilderPreviewModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { api, ApiError } from "@/lib/api";
import type { FormDetail } from "@/lib/types";

type ShareChannel = "link" | "embed" | "email" | "social";

export default function ShareFormPage(): React.ReactElement {
  const params = useParams<{ id: string }>();
  const formId = params.id;
  const { showToast, comingSoon } = useToast();

  const [form, setForm] = useState<FormDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState<boolean>(false);
  const [unpublishing, setUnpublishing] = useState<boolean>(false);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);

  const [slugDraft, setSlugDraft] = useState<string>("");
  const [savingSlug, setSavingSlug] = useState<boolean>(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [channel, setChannel] = useState<ShareChannel>("link");
  const [origin, setOrigin] = useState<string>("http://localhost:3000");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const loadForm = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.forms.get(formId);
      setForm(data);
      setSlugDraft(data.slug);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Could not load share settings.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [formId]);

  useEffect(() => {
    void loadForm();
  }, [loadForm]);

  const handleTitleCommit = async (nextTitle: string) => {
    if (!form) return;
    try {
      const updated = await api.forms.update(form.id, { title: nextTitle });
      setForm(updated);
      showToast("Form renamed", { variant: "success" });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not rename form.";
      showToast("Rename failed", { description: message, variant: "error" });
    }
  };

  const handlePublish = async () => {
    if (!form) return;
    setPublishing(true);
    try {
      const updated = await api.forms.publish(form.id);
      setForm(updated);
      showToast("Form published", {
        description: `Respondents can now access /to/${updated.slug}.`,
        variant: "success",
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not publish form.";
      showToast("Publish failed", { description: message, variant: "error" });
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!form) return;
    setUnpublishing(true);
    try {
      const updated = await api.forms.unpublish(form.id);
      setForm(updated);
      showToast("Form unpublished", {
        description: "The public link now shows an unavailable screen.",
        variant: "info",
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not unpublish form.";
      showToast("Action failed", { description: message, variant: "error" });
    } finally {
      setUnpublishing(false);
    }
  };

  const handleSlugSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const cleaned = slugDraft.trim().toLowerCase();
    if (cleaned.length < 3 || !/^[a-z0-9-]+$/.test(cleaned)) {
      setSlugError("Use at least 3 lowercase letters, numbers, or hyphens.");
      return;
    }

    setSlugError(null);
    setSavingSlug(true);
    try {
      const updated = await api.forms.update(form.id, { slug: cleaned });
      setForm(updated);
      setSlugDraft(updated.slug);
      showToast("Share URL updated", {
        description:
          updated.status === "published"
            ? "Republish if you want the live snapshot slug updated too."
            : undefined,
        variant: "success",
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not update slug.";
      setSlugError(message);
    } finally {
      setSavingSlug(false);
    }
  };

  const copyText = async (value: string, label = "Link copied") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast(label, { description: value, variant: "success" });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Copy ready", { description: value, variant: "info" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-appBg flex flex-col">
        <div className="h-14 bg-surface border-b border-borderSubtle animate-pulse" />
        <div className="max-w-4xl w-full mx-auto p-8 space-y-4">
          <div className="h-24 rounded-card bg-surface border border-borderSubtle animate-pulse" />
          <div className="h-64 rounded-card bg-surface border border-borderSubtle animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError || !form) {
    return (
      <div className="min-h-screen bg-appBg flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-card border border-borderSubtle bg-surface p-6 text-center shadow-soft">
          <div className="mx-auto h-10 w-10 rounded-card bg-red-50 text-red-600 inline-flex items-center justify-center">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-[16px] font-semibold text-ink">Unable to load Share page</h1>
          <p className="mt-1 text-[13px] text-ink-muted">{loadError ?? "Form not found."}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 rounded-control border border-borderSubtle px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-appBg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to workspace
            </Link>
            <Button variant="primary" size="sm" onClick={() => void loadForm()}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const publicUrl = `${origin}/to/${form.slug}`;
  const embedCode = `<iframe src="${publicUrl}" width="100%" height="600" style="border:0;border-radius:12px;" title="${form.title}"></iframe>`;

  return (
    <div className="min-h-screen flex flex-col bg-appBg text-ink">
      <BuilderHeader
        form={form}
        activeTab="share"
        publishing={publishing}
        onTitleCommit={handleTitleCommit}
        onPublish={handlePublish}
        onOpenPreview={() => setPreviewOpen(true)}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Publish Status Card */}
        <section className="rounded-card border border-borderSubtle bg-surface p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-ink-muted" />
              <h1 className="text-[16px] font-semibold text-ink">
                {form.status === "published"
                  ? form.has_unpublished_changes
                    ? "Your form is live (with unpublished edits)"
                    : "Your form is live and accepting responses"
                  : "This form is still a draft"}
              </h1>
              <Badge variant={form.status === "published" ? "published" : "draft"}>
                {form.status === "published" ? "Published" : "Draft"}
              </Badge>
            </div>
            <p className="text-[13px] text-ink-muted">
              {form.status === "published"
                ? form.has_unpublished_changes
                  ? "Republish to push your latest builder edits to the public link."
                  : "Anyone with the link below can view and submit responses without logging in."
                : "Publish your form to freeze a snapshot and activate the shareable respondent link."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {form.status === "published" ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleUnpublish()}
                  loading={unpublishing}
                >
                  {unpublishing ? "Unpublishing..." : "Unpublish"}
                </Button>
                {form.has_unpublished_changes ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void handlePublish()}
                    loading={publishing}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Republish
                  </Button>
                ) : null}
              </>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={() => void handlePublish()}
                loading={publishing}
              >
                <Send className="h-3.5 w-3.5" />
                {publishing ? "Publishing..." : "Publish form"}
              </Button>
            )}
          </div>
        </section>

        {/* Share Channels Card */}
        <section className="rounded-card border border-borderSubtle bg-surface shadow-soft overflow-hidden">
          <div className="px-5 pt-4 border-b border-borderSubtle flex items-center gap-2 overflow-x-auto">
            {(
              [
                { id: "link", label: "Share link", icon: Link2 },
                { id: "embed", label: "Embed in a web page", icon: Code2 },
                { id: "email", label: "Launch in an email", icon: Mail },
                { id: "social", label: "Share on social", icon: Share2 },
              ] as Array<{
                id: ShareChannel;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === "email" || tab.id === "social") {
                    comingSoon(tab.label);
                    return;
                  }
                  setChannel(tab.id);
                }}
                className={`inline-flex items-center gap-2 px-3 pb-3 text-[13px] font-medium border-b-2 whitespace-nowrap transition-colors ${
                  channel === tab.id
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 space-y-6">
            {channel === "link" ? (
              <>
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">Get the link</h2>
                  <p className="text-[13px] text-ink-muted mt-0.5">
                    Share this URL anywhere to collect one-question-at-a-time responses.
                  </p>

                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <div className="flex-1 h-10 px-3 rounded-control border border-borderSubtle bg-appBg flex items-center text-[13px] text-ink font-mono truncate">
                      {publicUrl}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => void copyText(publicUrl)}
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copied ? "Copied" : "Copy link"}
                      </Button>

                      <Link
                        href={`/to/${form.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-3 rounded-control border border-borderSubtle bg-surface hover:bg-appBg text-[13px] font-medium text-ink inline-flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Custom Slug */}
                <form
                  onSubmit={handleSlugSave}
                  className="pt-5 border-t border-borderSubtle space-y-3"
                >
                  <div>
                    <label
                      htmlFor="custom-slug-input"
                      className="block text-[13px] font-semibold text-ink"
                    >
                      Customize link slug
                    </label>
                    <p className="text-[12px] text-ink-muted">
                      Lowercase letters, numbers, and hyphens only.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="flex-1 flex items-center h-9 rounded-control border border-borderSubtle bg-surface overflow-hidden focus-within:border-primary/50">
                      <span className="px-3 h-full bg-appBg border-r border-borderSubtle inline-flex items-center text-[12px] text-ink-muted font-mono">
                        /to/
                      </span>
                      <input
                        id="custom-slug-input"
                        type="text"
                        value={slugDraft}
                        onChange={(e) => {
                          setSlugDraft(e.target.value);
                          setSlugError(null);
                        }}
                        maxLength={80}
                        className="flex-1 min-w-0 h-full px-3 text-[13px] font-mono text-ink focus:outline-none"
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      loading={savingSlug}
                      disabled={slugDraft.trim().toLowerCase() === form.slug}
                    >
                      {savingSlug ? "Saving..." : "Save slug"}
                    </Button>
                  </div>
                  {slugError ? (
                    <p className="text-[12px] text-red-600">{slugError}</p>
                  ) : null}
                </form>

                {/* QR Code Placeholder */}
                <div className="pt-5 border-t border-borderSubtle flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-control bg-appBg border border-borderSubtle inline-flex items-center justify-center text-ink-muted">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-ink">QR code download</p>
                      <p className="text-[12px] text-ink-muted">
                        Generate a printable PNG/SVG QR code for posters and events.
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => comingSoon("QR code export")}
                  >
                    Get QR code
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">Standard iframe embed</h2>
                  <p className="text-[13px] text-ink-muted mt-0.5">
                    Paste this snippet into your website to embed the form inline.
                  </p>
                </div>
                <pre className="rounded-control border border-borderSubtle bg-appBg p-3 text-[12px] font-mono text-ink overflow-x-auto">
                  {embedCode}
                </pre>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void copyText(embedCode, "Embed code copied")}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy embed code
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <BuilderPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        form={form}
      />
    </div>
  );
}
