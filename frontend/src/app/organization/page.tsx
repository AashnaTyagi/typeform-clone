"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Info, Search, UserPlus } from "lucide-react";
import { getInitials, useAuth, useRequireAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { ApiError, api } from "@/lib/api";
import type { OrgMember, PlanUsage } from "@/lib/types";

type OrgTab = "admin" | "members" | "plan";

const NAV_ITEMS: Array<{ id: OrgTab; label: string }> = [
  { id: "admin", label: "Admin settings" },
  { id: "members", label: "Members" },
  { id: "plan", label: "Plan & billing" },
];

function parseTab(value: string | null): OrgTab {
  return value === "members" || value === "plan" ? value : "admin";
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }): React.ReactElement {
  return (
    <div className="mb-6">
      <h1 className="text-[24px] font-normal text-ink tracking-tight">{title}</h1>
      <p className="mt-1 text-[14px] text-ink-muted">{subtitle}</p>
    </div>
  );
}

function AdminSettings(): React.ReactElement {
  const { user, updateUser } = useAuth();
  const currentName = user?.workspace_name?.trim() || (user?.email.split("@")[0] ?? "");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startEdit = () => {
    setDraft(currentName);
    setError(null);
    setEditing(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.trim();
    if (!name) {
      setError("Workspace name cannot be empty.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await api.account.updateWorkspace(name);
      updateUser(updated);
      setEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the name.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SectionHeader
        title="Admin settings"
        subtitle="Change your organization name and see the account that owns it."
      />
      <div className="space-y-4">
        <section className="rounded-card bg-surface border border-borderSubtle p-6">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-[6px] bg-[#3E6EA6] text-white text-[14px] font-semibold inline-flex items-center justify-center shrink-0">
              {currentName.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-[17px] font-medium text-ink truncate">{currentName}</span>
          </div>

          {editing ? (
            <form onSubmit={(e) => void save(e)} className="mt-4 space-y-2">
              <label htmlFor="workspace-name" className="block text-[12px] font-medium text-ink-muted">
                Organization name
              </label>
              <input
                id="workspace-name"
                type="text"
                value={draft}
                maxLength={120}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setEditing(false);
                }}
                className="w-full max-w-sm h-9 rounded-control border border-borderSubtle bg-surface px-3 text-[13px] text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              {error ? <p className="text-[12px] text-red-600 dark:text-red-400">{error}</p> : null}
              <div className="flex items-center gap-2 pt-1">
                <Button type="submit" size="sm" loading={saving}>
                  Save
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <Button variant="secondary" size="sm" className="mt-4" onClick={startEdit}>
              Change name
            </Button>
          )}
        </section>

        <section className="rounded-card bg-surface border border-borderSubtle p-6">
          <h2 className="text-[13px] font-medium text-ink">Account email</h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            The owner account for this organization. You sign in with this email.
          </p>
          <p className="mt-3 rounded-control bg-appBg px-4 py-3 text-[13px] font-medium text-ink">
            {user?.email}
          </p>
        </section>
      </div>
    </>
  );
}

function Members(): React.ReactElement {
  const [members, setMembers] = useState<OrgMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [inviteNote, setInviteNote] = useState(false);

  useEffect(() => {
    let active = true;
    api.account
      .members()
      .then((list) => active && setMembers(list))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load members."));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!members) return [];
    if (!q) return members;
    return members.filter((m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q));
  }, [members, query]);

  return (
    <>
      <SectionHeader title="Organization members" subtitle="Invite people and assign organization roles." />

      <div className="flex items-end justify-between gap-4 mb-4">
        <Button onClick={() => setInviteNote((v) => !v)} aria-expanded={inviteNote}>
          <UserPlus className="h-4 w-4" />
          Invite members
        </Button>
        <div className="w-48 border-b-2 border-ink pb-1.5 flex items-center justify-between text-[12px]">
          <span className="text-ink-muted">Editor seats</span>
          <span className="font-semibold text-ink">{members ? members.length : 1}/1</span>
        </div>
      </div>

      {inviteNote ? (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-control border border-borderSubtle bg-surface px-4 py-3 text-[13px] text-ink"
        >
          <Info className="h-4 w-4 text-ink-muted shrink-0 mt-0.5" />
          <span>
            Team sharing is not available in this build. Each account is its own organization with
            one owner.
          </span>
        </div>
      ) : null}

      <section className="rounded-card bg-surface border border-borderSubtle p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-[17px] font-medium text-ink">
            Organization members ({members ? members.length : "…"})
          </h2>
          <label className="relative w-full sm:w-72">
            <span className="sr-only">Search by name or email</span>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email"
              className="w-full h-9 rounded-control border border-borderSubtle bg-surface pl-8 pr-3 text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
        </div>

        <div className="mt-5 flex items-center justify-between border-b border-borderSubtle pb-3 text-[13px] text-ink">
          <span>Name</span>
          <span className="pr-16">Role</span>
        </div>

        {error ? (
          <p className="py-4 text-[13px] text-red-600 dark:text-red-400">{error}</p>
        ) : !members ? (
          <p className="py-4 text-[13px] text-ink-muted">Loading members...</p>
        ) : filtered.length === 0 ? (
          <p className="py-4 text-[13px] text-ink-muted">No members match your search.</p>
        ) : (
          <ul>
            {filtered.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 border-b border-borderSubtle py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-8 w-8 rounded-full bg-[#C7DDF6] text-[#223957] text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                    {getInitials(m.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] text-ink truncate">{m.name}</p>
                    <p className="text-[13px] text-ink-muted truncate">{m.email}</p>
                  </div>
                </div>
                <span className="h-8 w-24 rounded-control border border-borderSubtle px-3 inline-flex items-center text-[13px] text-ink-subtle">
                  Owner
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function PlanBilling(): React.ReactElement {
  const [usage, setUsage] = useState<PlanUsage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.account
      .usage()
      .then((u) => active && setUsage(u))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Could not load usage."));
    return () => {
      active = false;
    };
  }, []);

  const pct = usage ? Math.min(100, Math.round((usage.responses_used / usage.response_limit) * 100)) : 0;

  return (
    <>
      <SectionHeader title="Plan and billing" subtitle="See your current plan and how many responses you have used." />
      <div className="space-y-4">
        <section className="rounded-card bg-surface border border-borderSubtle p-6">
          <h2 className="text-[17px] font-semibold text-ink">{usage?.plan ?? "Free"}</h2>
          <p className="mt-1 text-[13px] text-ink">
            Discover the possibilities of conversational forms.{" "}
            <Link href="/pricing" className="font-medium underline underline-offset-2 hover:text-ink-muted">
              View plan features
            </Link>
            .
          </p>

          <div className="mt-4 border-t border-b border-borderSubtle py-4">
            {error ? (
              <p className="text-[13px] text-red-600 dark:text-red-400">{error}</p>
            ) : (
              <>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink">Responses</span>
                  <span className="text-ink-muted">
                    <strong className="text-ink">{usage ? usage.responses_used : "…"}</strong>
                    {" / "}
                    {usage ? usage.response_limit : "…"} on the Free plan
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full rounded-full bg-borderSubtle overflow-hidden"
                  role="progressbar"
                  aria-label="Responses used"
                  aria-valuemin={0}
                  aria-valuemax={usage?.response_limit ?? 0}
                  aria-valuenow={usage?.responses_used ?? 0}
                >
                  <div className="h-full bg-upgrade" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-[12px] text-ink-muted">
                  Counts submitted responses across all your forms. The limit is shown for reference;
                  this demo build does not block responses when it is reached.
                </p>
              </>
            )}
          </div>

          <Link
            href="/pricing"
            className="mt-4 inline-flex h-8 px-3 items-center rounded-control bg-primary hover:bg-primary-hover text-white text-[13px] font-medium transition-colors shadow-soft"
          >
            Upgrade
          </Link>
        </section>

        <section className="rounded-card bg-surface border border-borderSubtle p-6">
          <h2 className="text-[17px] font-medium text-ink">Billing details</h2>
          <p className="mt-2 text-[13px] text-ink-muted">
            Payments are not available in this build, so no billing or card details are stored.
          </p>
        </section>
      </div>
    </>
  );
}

function OrganizationContent(): React.ReactElement {
  const { user, checking } = useRequireAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));

  if (checking || !user) {
    return (
      <div className="min-h-screen bg-appBg flex items-center justify-center text-[13px] text-ink-muted">
        Checking session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <header className="h-14 px-4 sm:px-6 flex items-center justify-between">
        <Link
          href="/workspace"
          className="inline-flex items-center gap-1.5 text-[13px] text-ink hover:text-ink-muted transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Workspaces
        </Link>
        <div className="flex items-center gap-2.5">
          <Link
            href="/pricing"
            className="h-8 px-3 rounded-control bg-upgrade hover:bg-upgrade-hover text-white text-[13px] font-medium inline-flex items-center transition-colors"
          >
            View plans
          </Link>
          <span
            className="h-8 w-8 rounded-full bg-[#C7DDF6] text-[#223957] text-[11px] font-semibold inline-flex items-center justify-center"
            title={user.name}
          >
            {getInitials(user.name)}
          </span>
        </div>
      </header>

      <div className="flex-1 mx-2 mb-2 rounded-card bg-appBg flex flex-col md:flex-row min-h-0">
        <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-borderSubtle p-4">
          <p className="px-3 pt-2 pb-3 text-[15px] font-medium text-ink">Organization</p>
          <nav aria-label="Organization settings" className="flex md:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const active = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => router.replace(`/organization?tab=${item.id}`)}
                  className={`shrink-0 text-left rounded-control px-3 py-2.5 text-[13px] transition-colors ${
                    active ? "bg-borderSubtle font-medium text-ink" : "text-ink-muted hover:text-ink hover:bg-borderSubtle/60"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 px-4 sm:px-8 py-10 md:py-14">
          <div className="max-w-[720px] mx-auto">
            {tab === "admin" ? <AdminSettings /> : tab === "members" ? <Members /> : <PlanBilling />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function OrganizationPage(): React.ReactElement {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-appBg flex items-center justify-center text-[13px] text-ink-muted">
          Loading...
        </div>
      }
    >
      <OrganizationContent />
    </Suspense>
  );
}
