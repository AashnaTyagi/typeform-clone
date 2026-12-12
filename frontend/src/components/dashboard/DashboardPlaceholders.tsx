"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  CheckCircle2,
  Compass,
  Copy,
  Globe,
  Mail,
  Palette,
  Plus,
  Search,
  Sparkles,
  Tag,
  Users,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import type { DashboardTab } from "@/components/dashboard/DashboardChrome";
import type { FormListItem } from "@/lib/types";

export function PlaceholderTabContent({
  tab,
  forms = [],
}: {
  tab: Exclude<DashboardTab, "forms">;
  forms?: FormListItem[];
}): React.ReactElement {
  const { comingSoon } = useToast();

  if (tab === "contacts") {
    return (
      <div className="flex-1 p-6 sm:p-8 max-w-[1160px] mx-auto w-full">
        <div className="flex items-center justify-between pb-4 border-b border-borderSubtle">
          <h1 className="text-[20px] font-semibold text-ink">All contacts</h1>
          <Button variant="primary" size="sm" onClick={() => comingSoon("Contacts CRM")}>
            <Plus className="h-3.5 w-3.5" />
            Add contact
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div className="relative max-w-xs w-full">
            <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              readOnly
              onClick={() => comingSoon("Contact search")}
              placeholder="Search contacts"
              className="w-full h-9 pl-8 pr-3 rounded-control border border-borderSubtle bg-surface text-[13px] cursor-pointer"
            />
          </div>
          <Button variant="secondary" size="sm" onClick={() => comingSoon("Contact filters")}>
            Filter
          </Button>
        </div>

        <div className="mt-5 rounded-card border border-borderSubtle bg-surface p-14 text-center shadow-soft">
          <div className="mx-auto h-11 w-11 rounded-card bg-appBg text-ink-muted inline-flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-[17px] font-semibold text-ink">Ready to build your contact list?</h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Create contacts automatically from form submissions and email questions.
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            <Button variant="secondary" size="md" onClick={() => comingSoon("Sync contacts from forms")}>
              Sync from forms
            </Button>
            <Button variant="secondary" size="md" onClick={() => comingSoon("Import contacts CSV")}>
              Import contacts
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (tab === "automations") {
    return (
      <div className="flex-1 p-6 sm:p-10 max-w-[1160px] mx-auto w-full flex items-center">
        <div className="w-full rounded-card border border-borderSubtle bg-surface p-8 sm:p-12 shadow-soft grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-[22px] font-semibold text-ink">Keep the conversation going</h1>
            <p className="mt-2 text-[14px] text-ink-muted">
              Follow up with emails, webhook alerts, and automated actions whenever someone completes
              your form.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <Button variant="primary" size="md" onClick={() => comingSoon("Automations & webhooks")}>
                <Plus className="h-4 w-4" />
                Create automation
              </Button>
              <button
                type="button"
                onClick={() => comingSoon("Automations guide")}
                className="text-[13px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
              >
                Learn about automations
              </button>
            </div>
          </div>

          <div className="rounded-card bg-gradient-to-br from-lilac/45 via-purple-50 to-amber-50 dark:from-lilac/35 dark:via-[#241B2D] dark:to-[#29221A] p-6 border border-borderSubtle space-y-3">
            {[
              { icon: Workflow, label: "Form completed trigger" },
              { icon: Mail, label: "Send follow-up email" },
              { icon: Blocks, label: "Notify team webhook" },
            ].map((step) => (
              <div
                key={step.label}
                className="rounded-control bg-surface border border-borderSubtle px-4 py-3 shadow-soft flex items-center gap-3 text-[13px] font-medium text-ink"
              >
                <step.icon className="h-4 w-4 text-primary" />
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === "insights") {
    const totalForms = forms.length;
    const publishedForms = forms.filter((f) => f.status === "published").length;
    const totalViews = forms.reduce((sum, f) => sum + f.views, 0);
    const totalStarts = forms.reduce((sum, f) => sum + f.start_count, 0);
    const totalSubmissions = forms.reduce((sum, f) => sum + f.response_count, 0);
    const overallCompletion =
      totalStarts > 0 ? Math.round((totalSubmissions / totalStarts) * 1000) / 10 : 0;

    return (
      <div className="flex-1 p-6 sm:p-8 max-w-[1160px] mx-auto w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-semibold text-ink">Workspace insights</h1>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Aggregated performance across all {totalForms} form{totalForms === 1 ? "" : "s"} in
              your workspace ({publishedForms} published).
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 rounded-control bg-upgrade px-4 py-2 text-[13px] font-medium text-white hover:bg-upgrade-hover transition-colors self-start"
          >
            <Tag className="h-3.5 w-3.5" />
            Compare plans
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total views", value: totalViews.toLocaleString() },
            { label: "Total starts", value: totalStarts.toLocaleString() },
            { label: "Total submissions", value: totalSubmissions.toLocaleString() },
            { label: "Avg completion rate", value: `${overallCompletion}%` },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-card border border-borderSubtle bg-surface p-5 shadow-soft"
            >
              <p className="text-[12px] text-ink-muted">{kpi.label}</p>
              <p className="mt-1 text-[26px] font-semibold text-ink tabular-nums">{kpi.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-card border border-borderSubtle bg-surface shadow-soft overflow-hidden">
          <div className="px-5 py-3.5 border-b border-borderSubtle flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-ink">Per-form breakdown</h2>
            <span className="text-[12px] text-ink-muted">Click a form to view detailed results</span>
          </div>
          {forms.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-ink-muted">
              No forms yet. Create a form from the Forms tab to start tracking metrics.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-appBg text-ink-muted text-[12px] border-b border-borderSubtle">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Form</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium text-right">Views</th>
                    <th className="px-4 py-2.5 font-medium text-right">Starts</th>
                    <th className="px-4 py-2.5 font-medium text-right">Submissions</th>
                    <th className="px-5 py-2.5 font-medium text-right">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderSubtle">
                  {forms.map((form) => (
                    <tr key={form.id} className="hover:bg-appBg/60">
                      <td className="px-5 py-3 font-medium text-ink">
                        <Link
                          href={`/forms/${form.id}/results`}
                          className="hover:underline inline-flex items-center gap-1.5"
                        >
                          <span>{form.title}</span>
                          <ArrowRight className="h-3 w-3 text-ink-muted" />
                        </Link>
                      </td>
                      <td className="px-4 py-3 capitalize text-ink-muted">{form.status}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink-muted">
                        {form.views}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink-muted">
                        {form.start_count}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium text-ink">
                        {form.response_count}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-ink">
                        {form.completion_rate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tab === "pages") {
    return (
      <div className="flex-1 p-6 sm:p-10 max-w-[1160px] mx-auto w-full">
        <div className="rounded-card border border-borderSubtle bg-surface p-8 sm:p-12 shadow-soft grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-[22px] font-semibold text-ink">
              Build on-brand webpages in seconds
            </h1>
            <p className="mt-2 text-[14px] text-ink-muted">
              Create clean landing pages to host your forms, explain your offer, and drive higher
              completion rates.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <Button variant="primary" size="md" onClick={() => comingSoon("Landing Pages builder")}>
                <Plus className="h-4 w-4" />
                Create landing page
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-borderSubtle bg-gradient-to-br from-[#EFECE6] to-[#E3DFD3] dark:from-[#26222B] dark:to-[#1E1A23] p-6">
            <div className="rounded-control bg-surface border border-borderSubtle p-5 shadow-card">
              <div className="flex items-center justify-between text-[11px] text-ink-muted pb-3 border-b border-borderSubtle">
                <span className="font-semibold text-ink">Brand Studio</span>
                <span>About · Forms · Contact</span>
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-4 w-3/4 rounded bg-ink/10" />
                <div className="h-3 w-1/2 rounded bg-ink/10" />
                <span className="mt-3 inline-flex items-center gap-1 rounded-control bg-primary px-3 py-1.5 text-[11px] font-medium text-white">
                  <Globe className="h-3 w-3" />
                  Launch embedded form
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Research Flow
  return (
    <div className="flex-1 p-6 sm:p-10 max-w-[1160px] mx-auto w-full space-y-6">
      <div className="rounded-card border border-borderSubtle bg-surface p-8 shadow-soft grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Interactive Demo
          </p>
          <h1 className="mt-2 text-[22px] font-semibold text-ink">
            Try conversational research and see insights faster
          </h1>
          <p className="mt-2 text-[14px] text-ink-muted">
            Run guided studies, collect structured feedback from respondents, and review key
            themes in one place.
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            <Button variant="primary" size="md" onClick={() => comingSoon("Research Flow studies")}>
              Try for free
            </Button>
            <Button variant="secondary" size="md" onClick={() => comingSoon("Research Flow demo")}>
              View demo
            </Button>
          </div>
        </div>

        <div className="rounded-card bg-gradient-to-br from-[#2A222B] to-[#4E3558] p-6 text-white">
          <div className="rounded-control bg-surface text-ink p-5 shadow-card">
            <div className="flex items-center gap-2 text-[12px] text-ink-muted">
              <Compass className="h-4 w-4 text-purple-700 dark:text-purple-300" />
              <span>Study Preview</span>
            </div>
            <p className="mt-2 text-[15px] font-medium">
              How do you evaluate new tools for your weekly workflow?
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-purple-700 dark:text-purple-300 font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              Guided follow-ups (Coming Soon)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function IntegrationsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): React.ReactElement {
  const { comingSoon } = useToast();
  const apps = [
    { name: "Webhooks", desc: "POST JSON payloads to any URL on new submissions." },
    { name: "Spreadsheet Sync", desc: "Append new responses automatically to rows." },
    { name: "Team Chat Alerts", desc: "Send instant channel notifications on submit." },
    { name: "CRM Contact Sync", desc: "Create or update contact records from email answers." },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Connected Integrations"
      description="Integrations and webhooks are mocked as Coming Soon in this assignment build."
      maxWidthClass="max-w-xl"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {apps.map((app) => (
          <div
            key={app.name}
            className="rounded-card border border-borderSubtle bg-appBg/60 p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <p className="text-[14px] font-semibold text-ink">{app.name}</p>
              <p className="text-[12px] text-ink-muted mt-1">{app.desc}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => comingSoon(app.name)}>
              Connect
              <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export function BrandKitModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): React.ReactElement {
  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="text-center py-4">
        <div className="mx-auto h-12 w-12 rounded-card bg-emerald-50 dark:bg-emerald-950/50 text-upgrade inline-flex items-center justify-center">
          <Palette className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-[18px] font-semibold text-ink">Create brand kits</h2>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          Organize shared palettes and logos across your team&apos;s forms. Per-form themes are
          available directly inside the Builder.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 rounded-control bg-upgrade px-4 py-2 text-[13px] font-medium text-white hover:bg-upgrade-hover transition-colors"
          >
            <Tag className="h-3.5 w-3.5" />
            Upgrade plan
          </Link>
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function InviteModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): React.ReactElement {
  const { showToast, comingSoon } = useToast();
  const sampleLink = "https://example.com/invite/demo-workspace";

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(sampleLink);
      showToast("Invite link copied", { description: "Team sharing is a demo preview.", variant: "success" });
    } catch {
      comingSoon("Team sharing");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite teammates"
      description="Team collaboration and workspace sharing are Coming Soon in this student project."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-3 pt-1">
        <div className="rounded-control border border-borderSubtle bg-appBg px-3 py-2.5 flex items-center justify-between gap-2 text-[12px] text-ink-muted">
          <span className="truncate">{sampleLink}</span>
          <CheckCircle2 className="h-4 w-4 text-upgrade shrink-0" />
        </div>
        <Button variant="primary" size="md" onClick={copyInvite} className="w-full">
          <Copy className="h-3.5 w-3.5" />
          Copy invite link
        </Button>
      </div>
    </Modal>
  );
}
