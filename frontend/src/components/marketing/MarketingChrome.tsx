"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  TrendingUp,
  UserCheck,
  X,
} from "lucide-react";
import { getInitials, useAuth } from "@/components/auth/AuthProvider";
import { TypeFormLogo } from "@/components/brand/TypeFormLogo";
import { MarketingThemeToggle } from "@/components/theme/ThemeProvider";
import { APP_NAME, FOOTER_CREDIT, FOOTER_DISCLAIMER } from "@/lib/constants";

type DropdownKey = "platform" | "solutions" | "resources" | null;

export function AnnouncementBanner(): React.ReactElement | null {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-[#2B232D] text-white text-[13px] px-4 py-2.5 relative flex items-center justify-center">
      <div className="flex flex-wrap items-center justify-center gap-2 pr-8 text-center">
        <span>
          Connect Claude, ChatGPT, or any MCP-ready assistant to your {APP_NAME} account.
        </span>
        <Link
          href="/workspace"
          className="font-semibold underline underline-offset-4 hover:text-lilac transition-colors"
        >
          Try it now
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-white/10 text-white/80 hover:text-white transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface PublicNavbarProps {
  onOpenContactSales?: () => void;
}

export function PublicNavbar({ onOpenContactSales }: PublicNavbarProps): React.ReactElement {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setAvatarMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setAvatarMenuOpen(false);
        setContactOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggleMenu = (key: Exclude<DropdownKey, null>) => {
    setAvatarMenuOpen(false);
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const handleContactSales = () => {
    setOpenMenu(null);
    if (onOpenContactSales) {
      onOpenContactSales();
    } else {
      setContactOpen(true);
    }
  };

  return (
    <>
      <header
        ref={navRef}
        className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-borderSubtle"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="shrink-0" onClick={() => setOpenMenu(null)}>
              <TypeFormLogo />
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-ink">
              <button
                type="button"
                aria-expanded={openMenu === "platform"}
                onClick={() => toggleMenu("platform")}
                className="inline-flex items-center gap-1 py-2 hover:text-ink-muted transition-colors"
              >
                <span>Platform</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === "platform" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <button
                type="button"
                aria-expanded={openMenu === "solutions"}
                onClick={() => toggleMenu("solutions")}
                className="inline-flex items-center gap-1 py-2 hover:text-ink-muted transition-colors"
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === "solutions" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <button
                type="button"
                aria-expanded={openMenu === "resources"}
                onClick={() => toggleMenu("resources")}
                className="inline-flex items-center gap-1 py-2 hover:text-ink-muted transition-colors"
              >
                <span>Resources</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === "resources" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/pricing"
                onClick={() => setOpenMenu(null)}
                className="py-2 hover:text-ink-muted transition-colors"
              >
                Pricing
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <MarketingThemeToggle />
            {!loading && user ? (
              <div className="relative flex items-center gap-2.5">
                <Link
                  href="/workspace"
                  className="h-9 px-4 rounded-control bg-primary hover:bg-primary-hover text-white text-[13px] font-medium inline-flex items-center transition-colors shadow-soft"
                >
                  Workspace
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setAvatarMenuOpen((prev) => !prev);
                  }}
                  aria-label="Account menu"
                  aria-expanded={avatarMenuOpen}
                  className="h-9 w-9 rounded-full bg-[#C7DDF6] text-[#1D3557] text-[12px] font-semibold inline-flex items-center justify-center hover:opacity-90 transition-opacity"
                >
                  {getInitials(user.name)}
                </button>
                {avatarMenuOpen ? (
                  <div className="absolute right-0 top-11 w-60 rounded-card border border-borderSubtle bg-surface shadow-popover py-2 z-50 text-[13px]">
                    <div className="px-3.5 py-2 border-b border-borderSubtle flex items-center gap-2.5">
                      <span className="h-8 w-8 rounded-full bg-[#C7DDF6] text-[#1D3557] text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                        {getInitials(user.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">{user.name}</p>
                        <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
                      </div>
                    </div>
                    <Link
                      href="/workspace"
                      onClick={() => setAvatarMenuOpen(false)}
                      className="block px-3.5 py-2 text-ink hover:bg-appBg"
                    >
                      My forms
                    </Link>
                    <Link
                      href="/pricing"
                      onClick={() => setAvatarMenuOpen(false)}
                      className="block px-3.5 py-2 text-ink hover:bg-appBg"
                    >
                      Compare plans
                    </Link>
                    <div className="my-1 border-t border-borderSubtle" />
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setAvatarMenuOpen(false);
                        router.refresh();
                      }}
                      className="w-full px-3.5 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Log out
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="h-9 px-3.5 rounded-control text-[13px] font-medium text-ink hover:bg-appBg inline-flex items-center transition-colors"
                >
                  Log in
                </Link>
                <button
                  type="button"
                  onClick={handleContactSales}
                  className="hidden sm:inline-flex h-9 px-4 rounded-control border border-[#2A222B] bg-white hover:bg-appBg text-[13px] font-medium text-ink items-center transition-colors"
                >
                  Contact sales
                </button>
                <Link
                  href="/signup"
                  className="h-9 px-4 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[13px] font-medium inline-flex items-center transition-colors shadow-soft"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mega-menus matching references 135334, 135350, 135407 */}
        {openMenu === "platform" ? (
          <div className="border-t border-borderSubtle bg-white shadow-popover">
            <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  PLATFORM
                </p>
                <ul className="space-y-3 text-[13px]">
                  {[
                    { title: "Platform overview", desc: `What is ${APP_NAME}?`, href: "/#features" },
                    { title: `${APP_NAME} Builder`, desc: "Drag-and-drop question flow", href: "/workspace" },
                    { title: "Form Settings", desc: "Scheduling & access controls", href: "/workspace" },
                    { title: "Analytics and reporting", desc: "Answers you can act on", href: "/to/product-feedback" },
                    { title: "Integrations", desc: "Connect your favorite apps", href: "/#integrations" },
                  ].map((item) => (
                    <li key={item.title}>
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg transition-colors"
                      >
                        <div className="font-medium text-ink">{item.title}</div>
                        <div className="text-[12px] text-ink-muted">{item.desc}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  TOOLS
                </p>
                <ul className="space-y-2.5 text-[14px] text-ink">
                  {[
                    { label: "Form builder", href: "/workspace" },
                    { label: "Survey maker", href: "/to/product-feedback" },
                    { label: "Registration form builder", href: "/to/event-registration" },
                    { label: "Lead generation forms", href: "/#templates" },
                    { label: "Feedback forms", href: "/#gather-data" },
                    { label: "Short form builder", href: "/signup" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="hover:text-ink-muted transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  TEMPLATES
                </p>
                <div className="rounded-card border border-borderSubtle bg-[#F7EFFB] p-4 space-y-2">
                  <div className="rounded-control bg-white p-3 border border-borderSubtle">
                    <p className="text-[12px] font-medium text-ink">
                      What&apos;s the best email to reach you on?
                    </p>
                    <p className="text-[11px] text-ink-subtle mt-1 border-b border-borderSubtle pb-1">
                      name@example.com
                    </p>
                  </div>
                  <p className="text-[13px] font-medium text-ink">
                    Free form, survey, and quiz templates
                  </p>
                  <Link
                    href="/#templates"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink underline underline-offset-4"
                  >
                    Choose one <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {openMenu === "solutions" ? (
          <div className="border-t border-borderSubtle bg-white shadow-popover">
            <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <UserCheck className="h-3.5 w-3.5" />
                  TEAMS
                </p>
                <ul className="space-y-3 text-[13px]">
                  {[
                    { title: "Marketing", desc: "For B2B and B2C marketing", href: "/#templates" },
                    { title: "Product", desc: "For product, UX, and research", href: "/to/product-feedback" },
                    { title: "Human resources", desc: "For HR, ops, and talent", href: "/to/event-registration" },
                    { title: "Customer success", desc: "For CS and education", href: "/to/product-feedback" },
                  ].map((item) => (
                    <li key={item.title}>
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg transition-colors"
                      >
                        <div className="font-medium text-ink">{item.title}</div>
                        <div className="text-[12px] text-ink-muted">{item.desc}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <TrendingUp className="h-3.5 w-3.5" />
                  USE CASES
                </p>
                <ul className="space-y-2.5 text-[14px] text-ink">
                  {[
                    { label: "Lead generation", href: "/#templates" },
                    { label: "Event registration", href: "/to/event-registration" },
                    { label: "Employee satisfaction", href: "/workspace" },
                    { label: "Customer feedback", href: "/to/product-feedback" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="hover:text-ink-muted transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li className="pt-2">
                    <Link
                      href="/#gather-data"
                      onClick={() => setOpenMenu(null)}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold underline underline-offset-4"
                    >
                      View all use cases <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  PLANS
                </p>
                <ul className="space-y-3 text-[13px]">
                  {[
                    { title: "Basic & Plus", desc: "Plans for growing teams", href: "/pricing" },
                    { title: "Business", desc: "Analytics and conversion tracking", href: "/pricing" },
                    { title: "Growth Flow", desc: "Plans for GTM teams", href: "/pricing", badge: "NEW" },
                    { title: "Enterprise", desc: "Plans for larger orgs", href: "/pricing" },
                  ].map((item) => (
                    <li key={item.title}>
                      <Link
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg transition-colors"
                      >
                        <div className="font-medium text-ink inline-flex items-center gap-2">
                          <span>{item.title}</span>
                          {item.badge ? (
                            <span className="rounded-full bg-[#D8B4F8] px-2 py-0.5 text-[10px] font-semibold text-[#3C1E5E]">
                              {item.badge}
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[12px] text-ink-muted">{item.desc}</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {openMenu === "resources" ? (
          <div className="border-t border-borderSubtle bg-white shadow-popover">
            <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <LifeBuoy className="h-3.5 w-3.5" />
                  SUPPORT
                </p>
                <ul className="space-y-3 text-[13px]">
                  <li>
                    <Link
                      href="/#faqs"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg"
                    >
                      <div className="font-medium text-ink">Help center & FAQs</div>
                      <div className="text-[12px] text-ink-muted">Find quick answers</div>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/to/product-feedback"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg"
                    >
                      <div className="font-medium text-ink">Interactive demo</div>
                      <div className="text-[12px] text-ink-muted">Test a live form flow</div>
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleContactSales}
                      className="w-full text-left rounded-control p-1.5 -mx-1.5 hover:bg-appBg"
                    >
                      <div className="font-medium text-ink">Contact us</div>
                      <div className="text-[12px] text-ink-muted">Speak to our team</div>
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-4">
                  <Building2 className="h-3.5 w-3.5" />
                  PROJECT
                </p>
                <ul className="space-y-3 text-[13px]">
                  <li>
                    <Link
                      href="/workspace"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg"
                    >
                      <div className="font-medium text-ink">Creator workspace</div>
                      <div className="text-[12px] text-ink-muted">Build and manage forms</div>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/pricing"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-control p-1.5 -mx-1.5 hover:bg-appBg"
                    >
                      <div className="font-medium text-ink">Plans & features</div>
                      <div className="text-[12px] text-ink-muted">Compare tiers and limits</div>
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  GUIDES
                </p>
                <div className="rounded-card border border-borderSubtle bg-[#FAF9FB] p-4 space-y-2">
                  <div className="h-20 rounded-control bg-gradient-to-br from-[#F3E8FF] to-[#E2D4F8] flex items-center justify-center text-[12px] font-medium text-[#3C323E]">
                    Conversational form design guide
                  </div>
                  <p className="text-[13px] text-ink-muted">
                    Explore our builder, templates, and live response analytics.
                  </p>
                  <Link
                    href="/#build-steps"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink underline underline-offset-4"
                  >
                    See how it works <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      {contactOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-sales-title"
        >
          <div className="w-full max-w-md rounded-modal bg-white border border-borderSubtle p-6 shadow-popover space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="contact-sales-title" className="text-[18px] font-semibold text-ink">
                  Contact {APP_NAME} Sales
                </h2>
                <p className="text-[13px] text-ink-muted mt-1">
                  This is an educational student assignment clone. All core builder, sharing, and
                  analytics features are free to explore right in your workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                aria-label="Close dialog"
                className="p-1 rounded hover:bg-appBg text-ink-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Link
                href="/pricing"
                onClick={() => setContactOpen(false)}
                className="h-9 px-4 rounded-control border border-borderSubtle text-[13px] font-medium text-ink inline-flex items-center hover:bg-appBg"
              >
                Compare plans
              </Link>
              <Link
                href="/signup"
                onClick={() => setContactOpen(false)}
                className="h-9 px-4 rounded-control bg-primary text-white text-[13px] font-medium inline-flex items-center hover:bg-primary-hover"
              >
                Create free account
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function PublicFooter(): React.ReactElement {
  const columns = [
    {
      heading: "PRODUCT",
      links: [
        { label: "Pricing", href: "/pricing" },
        { label: "Enterprise", href: "/pricing" },
        { label: "Form builder", href: "/workspace" },
        { label: "Live demo", href: "/to/product-feedback" },
      ],
    },
    {
      heading: "TEMPLATES",
      links: [
        { label: "Popular templates", href: "/#templates" },
        { label: "Event registration", href: "/to/event-registration" },
        { label: "Product feedback", href: "/to/product-feedback" },
        { label: "Lead generation", href: "/#templates" },
      ],
    },
    {
      heading: "INTEGRATIONS",
      links: [
        { label: "Popular integration apps", href: "/#integrations" },
        { label: "Workflow tools", href: "/#integrations" },
        { label: "CRM & notifications", href: "/workspace" },
        { label: "Analytics & CSV export", href: "/workspace" },
      ],
    },
    {
      heading: "RESOURCES",
      links: [
        { label: "How it works", href: "/#build-steps" },
        { label: "Security", href: "/#security" },
        { label: "Forms FAQs", href: "/#faqs" },
        { label: "Workspace", href: "/workspace" },
      ],
    },
    {
      heading: "GET TO KNOW US",
      links: [
        { label: "Log in", href: "/login" },
        { label: "Sign up", href: "/signup" },
        { label: "Compare plans", href: "/pricing" },
        { label: "Start building", href: "/workspace" },
      ],
    },
  ];

  return (
    <footer className="bg-[#262027] text-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-14 pb-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 pb-12 border-b border-white/10">
          {columns.map((col) => (
            <div key={col.heading}>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/90 mb-4">
                {col.heading}
              </h3>
              <ul className="space-y-3 text-[13px] text-white/75">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-white/70">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] bg-white text-[#262027] font-bold text-[11px]">
              TF
            </span>
            <span>
              <strong className="font-semibold text-white">{APP_NAME}</strong> · {FOOTER_DISCLAIMER} · {FOOTER_CREDIT}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/workspace" className="hover:text-white transition-colors">
              Workspace
            </Link>
            <Link href="/pricing" className="hover:text-white transition-colors">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-white transition-colors">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
