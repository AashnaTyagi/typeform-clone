"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/marketing/MarketingChrome";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { APP_NAME, DEMO_CREATOR } from "@/lib/constants";

export default function SignupPage(): React.ReactElement {
  const { comingSoon } = useToast();

  return (
    <div className="min-h-screen flex flex-col bg-marketingBg text-ink">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4 px-2">
            <h1 className="font-display text-[34px] font-medium leading-tight text-ink">
              Start building better forms with {APP_NAME}
            </h1>
            <p className="text-[14px] text-ink-muted leading-relaxed">
              Jump straight into the creator workspace with pre-seeded sample forms and live
              responses ready to explore.
            </p>
            <ul className="space-y-2.5 text-[13px] text-ink">
              {[
                "Unlimited draft and published forms in demo mode",
                "All 8 question types with live preview and theme presets",
                "Real-time analytics, response table, and CSV export",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-upgrade shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-borderSubtle bg-surface p-7 shadow-popover space-y-5">
            <div>
              <h2 className="text-[18px] font-semibold text-ink">Instant demo access</h2>
              <p className="text-[13px] text-ink-muted mt-1">
                No sign-up credentials required for this educational project.
              </p>
            </div>

            <div className="space-y-2.5">
              <Link
                href="/workspace"
                className="w-full h-10 rounded-control bg-primary hover:bg-primary-hover text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Enter workspace as {DEMO_CREATOR.name}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Button
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => comingSoon("Custom account registration")}
              >
                Register with email
              </Button>
            </div>

            <p className="text-center text-[12px] text-ink-muted">
              Already have a workspace?{" "}
              <Link href="/login" className="font-medium text-ink underline underline-offset-4">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
