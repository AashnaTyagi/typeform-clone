"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, UserCheck } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/marketing/MarketingChrome";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { DEMO_CREATOR } from "@/lib/constants";

export default function LoginPage(): React.ReactElement {
  const { comingSoon } = useToast();

  return (
    <div className="min-h-screen flex flex-col bg-marketingBg text-ink">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-card border border-borderSubtle bg-surface p-7 sm:p-8 shadow-popover space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="font-display text-[28px] font-medium text-ink">Welcome back</h1>
            <p className="text-[13px] text-ink-muted">
              Authentication is simplified in this student project — a default creator session is
              ready to use.
            </p>
          </div>

          <div className="rounded-control border border-borderSubtle bg-appBg/70 p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary text-white text-[13px] font-semibold inline-flex items-center justify-center shrink-0">
              {DEMO_CREATOR.initials}
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-ink">{DEMO_CREATOR.name}</p>
              <p className="text-[12px] text-ink-muted truncate">{DEMO_CREATOR.email}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/workspace"
              className="w-full h-10 rounded-control bg-primary hover:bg-primary-hover text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <UserCheck className="h-4 w-4" />
              <span>Continue as {DEMO_CREATOR.name}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Button
              variant="secondary"
              size="md"
              className="w-full"
              onClick={() => comingSoon("Multi-account login")}
            >
              Use another account
            </Button>
          </div>

          <p className="text-center text-[12px] text-ink-muted">
            Need a new workspace?{" "}
            <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
              Create demo account
            </Link>
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
