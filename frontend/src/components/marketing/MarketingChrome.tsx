"use client";

import React from "react";
import Link from "next/link";
import { TypeFormLogo } from "@/components/brand/TypeFormLogo";
import { APP_NAME, FOOTER_DISCLAIMER } from "@/lib/constants";

export function PublicNavbar(): React.ReactElement {
  return (
    <header className="sticky top-0 z-30 bg-marketingBg/90 backdrop-blur border-b border-borderSubtle">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="shrink-0">
            <TypeFormLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-ink-muted">
            <Link href="/#features" className="hover:text-ink transition-colors">
              Features
            </Link>
            <Link href="/to/product-feedback" className="hover:text-ink transition-colors">
              Live Demo
            </Link>
            <Link href="/pricing" className="hover:text-ink transition-colors">
              Pricing
            </Link>
            <Link href="/workspace" className="hover:text-ink transition-colors">
              Workspace
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="h-9 px-3.5 rounded-control text-[13px] font-medium text-ink hover:bg-appBg inline-flex items-center transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="h-9 px-4 rounded-control bg-primary hover:bg-primary-hover text-white text-[13px] font-medium inline-flex items-center transition-colors shadow-soft"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter(): React.ReactElement {
  return (
    <footer className="border-t border-borderSubtle bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-ink-muted">
        <div className="flex items-center gap-3">
          <TypeFormLogo showWordmark={false} size="sm" />
          <span>
            <strong className="font-semibold text-ink">{APP_NAME}</strong> · {FOOTER_DISCLAIMER}
          </span>
        </div>

        <div className="flex items-center gap-5">
          <Link href="/workspace" className="hover:text-ink transition-colors">
            Workspace
          </Link>
          <Link href="/pricing" className="hover:text-ink transition-colors">
            Pricing
          </Link>
          <Link href="/login" className="hover:text-ink transition-colors">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  );
}
