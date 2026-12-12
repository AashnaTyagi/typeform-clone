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
  Download,
  ExternalLink,
  Globe,
  Link2,
  Mail,
  QrCode,
  RefreshCw,
  Send,
  Share2,
} from "lucide-react";
import { useRequireAuth } from "@/components/auth/AuthProvider";
import { BuilderHeader } from "@/components/builder/BuilderHeader";
import { BuilderPreviewModal } from "@/components/builder/BuilderPreviewModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { api, ApiError } from "@/lib/api";
import { generateQrMatrix, qrMatrixToSvgString } from "@/lib/qr";
import type { FormDetail } from "@/lib/types";

type ShareChannel = "link" | "embed" | "email" | "social";

export default function ShareFormPage(): React.ReactElement {
  const params = useParams<{ id: string }>();
  const formId = params.id;
  const { checking } = useRequireAuth();
  const { showToast } = useToast();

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
    if (checking) return;
    void loadForm();
  }, [checking, loadForm]);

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

  if (checking || loading) {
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
          <div className="mx-auto h-10 w-10 rounded-card bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 inline-flex items-center justify-center">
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
  const qrMatrix = generateQrMatrix(publicUrl);
  const qrSvg = qrMatrixToSvgString(qrMatrix);

  const downloadQrSvg = () => {
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${form.slug}-qr.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
    showToast("QR SVG downloaded", { variant: "success" });
  };

  const downloadQrPng = () => {
    const scale = 10;
    const quiet = 4;
    const dim = (qrMatrix.length + quiet * 2) * scale;
    const canvas = document.createElement("canvas");
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#262027";
    qrMatrix.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell === 1) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      });
    });
    const pngUrl = canvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = pngUrl;
    anchor.download = `${form.slug}-qr.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    showToast("QR PNG downloaded", { variant: "success" });
  };

  const emailSubject = encodeURIComponent(`Please fill out: ${form.title}`);
  const emailBody = encodeURIComponent(
    `Hi,\n\nI'd love your quick feedback on "${form.title}". It only takes a minute:\n${publicUrl}\n`
  );
  const emailHtmlSnippet = `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #EEEDEF;border-radius:12px;">
  <h2 style="margin:0 0 8px;color:#2A222B;font-size:20px;">${form.title}</h2>
  <p style="margin:0 0 18px;color:#6E6770;font-size:14px;">We&apos;d appreciate your quick response.</p>
  <a href="${publicUrl}" style="display:inline-block;padding:10px 20px;background:#3C323E;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">Start form</a>
</div>`;

  const socialShareText = `Take a moment to fill out "${form.title}":`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(socialShareText)}&url=${encodeURIComponent(publicUrl)}`;
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${socialShareText} ${publicUrl}`)}`;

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
                onClick={() => setChannel(tab.id)}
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

                {/* QR Code Generator & Download */}
                <div className="pt-5 border-t border-borderSubtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="h-20 w-20 rounded-control bg-white border border-borderSubtle p-1.5 shrink-0"
                      aria-label="QR code preview for form link"
                      dangerouslySetInnerHTML={{ __html: qrSvg }}
                    />
                    <div>
                      <p className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
                        <QrCode className="h-4 w-4 text-ink-muted" />
                        QR code download
                      </p>
                      <p className="text-[12px] text-ink-muted mt-0.5">
                        Scannable QR code pointing to <span className="font-mono">/to/{form.slug}</span>.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="secondary" size="sm" onClick={downloadQrSvg}>
                      <Download className="h-3.5 w-3.5" />
                      SVG
                    </Button>
                    <Button variant="secondary" size="sm" onClick={downloadQrPng}>
                      <Download className="h-3.5 w-3.5" />
                      PNG
                    </Button>
                  </div>
                </div>
              </>
            ) : channel === "embed" ? (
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
            ) : channel === "email" ? (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[14px] font-semibold text-ink">Launch in an email</h2>
                    <p className="text-[13px] text-ink-muted mt-0.5">
                      Open a pre-filled invite in your email client or copy the HTML card snippet.
                    </p>
                  </div>
                  <a
                    href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
                    className="h-9 px-4 rounded-control bg-primary hover:bg-primary-hover text-white text-[13px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Open in email app
                  </a>
                </div>

                <div className="rounded-card border border-borderSubtle bg-appBg p-5">
                  <div className="max-w-md mx-auto rounded-card border border-borderSubtle bg-surface p-5 shadow-soft space-y-3">
                    <h3 className="text-[16px] font-semibold text-ink">{form.title}</h3>
                    <p className="text-[13px] text-ink-muted">
                      We&apos;d appreciate your quick response.
                    </p>
                    <span className="inline-flex rounded-control bg-primary text-white px-4 py-2 text-[13px] font-medium">
                      Start form
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <pre className="rounded-control border border-borderSubtle bg-appBg p-3 text-[12px] font-mono text-ink overflow-x-auto">
                    {emailHtmlSnippet}
                  </pre>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void copyText(emailHtmlSnippet, "Email HTML copied")}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy HTML snippet
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">Share on social</h2>
                  <p className="text-[13px] text-ink-muted mt-0.5">
                    Post your published form link directly or copy a ready-to-share message.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <a
                    href={xShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-control border border-borderSubtle bg-surface hover:bg-appBg px-4 py-3 flex items-center justify-between text-[13px] font-medium text-ink transition-colors"
                  >
                    <span>Share on X</span>
                    <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                  </a>
                  <a
                    href={linkedInShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-control border border-borderSubtle bg-surface hover:bg-appBg px-4 py-3 flex items-center justify-between text-[13px] font-medium text-ink transition-colors"
                  >
                    <span>Share on LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                  </a>
                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-control border border-borderSubtle bg-surface hover:bg-appBg px-4 py-3 flex items-center justify-between text-[13px] font-medium text-ink transition-colors"
                  >
                    <span>Share on WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                  </a>
                </div>

                <div className="pt-2 border-t border-borderSubtle flex items-center justify-between gap-3">
                  <p className="text-[12px] text-ink-muted truncate">
                    {socialShareText} <span className="font-mono">{publicUrl}</span>
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      void copyText(`${socialShareText} ${publicUrl}`, "Social post copied")
                    }
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy post
                  </Button>
                </div>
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
