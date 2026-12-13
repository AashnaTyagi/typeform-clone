"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, X } from "lucide-react";
import { getInitials, useAuth } from "@/components/auth/AuthProvider";
import { TypeFormLogo } from "@/components/brand/TypeFormLogo";
import { MegaMenuPanel } from "@/components/marketing/MegaMenu";
import { APP_NAME } from "@/lib/constants";

type DropdownKey = "platform" | "solutions" | "resources" | null;

export function AnnouncementBanner(): React.ReactElement | null {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative flex min-h-[72px] items-center justify-center bg-[#3E3040] px-6 py-6 text-white sm:px-[72px]">
      <div className="flex flex-wrap items-center justify-center gap-2 text-center text-[16px] leading-[19.2px]">
        <span>
          Connect Claude, ChatGPT, or any MCP-ready assistant to your {APP_NAME} account.
        </span>
        <Link
          href="/workspace"
          className="underline underline-offset-4 transition-colors hover:text-lilac"
        >
          Try it now
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-6 top-6 inline-flex h-6 w-6 items-center justify-center rounded text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <X className="h-5 w-5" />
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

  // Menus open on hover like the reference header; click still toggles for touch and keyboard.
  const openOnHover = (key: Exclude<DropdownKey, null>) => {
    setAvatarMenuOpen(false);
    setOpenMenu(key);
  };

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
        onMouseLeave={() => setOpenMenu(null)}
        className="sticky top-0 z-40 bg-marketingBg"
      >
        <div className="mx-auto flex h-[88px] max-w-[1536px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-[39px]">
            <Link
              href="/"
              className="flex shrink-0 items-center"
              onMouseEnter={() => setOpenMenu(null)}
              onClick={() => setOpenMenu(null)}
            >
              <TypeFormLogo collapseOnScroll />
            </Link>

            <nav className="hidden items-center gap-5 text-[16px] font-normal leading-[1.4] text-ink md:flex">
              <button
                type="button"
                aria-expanded={openMenu === "platform"}
                onMouseEnter={() => openOnHover("platform")}
                onClick={() => toggleMenu("platform")}
                className={`inline-flex items-center gap-2 py-2 transition-colors ${
                  openMenu === "platform" ? "text-[#655d67]" : "hover:text-[#655d67]"
                }`}
              >
                <span>Platform</span>
                <ChevronDown
                  strokeWidth={1.75}
                  className={`h-4 w-4 transition-transform duration-200 ease-out ${
                    openMenu === "platform" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <button
                type="button"
                aria-expanded={openMenu === "solutions"}
                onMouseEnter={() => openOnHover("solutions")}
                onClick={() => toggleMenu("solutions")}
                className={`inline-flex items-center gap-2 py-2 transition-colors ${
                  openMenu === "solutions" ? "text-[#655d67]" : "hover:text-[#655d67]"
                }`}
              >
                <span>Solutions</span>
                <ChevronDown
                  strokeWidth={1.75}
                  className={`h-4 w-4 transition-transform duration-200 ease-out ${
                    openMenu === "solutions" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <button
                type="button"
                aria-expanded={openMenu === "resources"}
                onMouseEnter={() => openOnHover("resources")}
                onClick={() => toggleMenu("resources")}
                className={`inline-flex items-center gap-2 py-2 transition-colors ${
                  openMenu === "resources" ? "text-[#655d67]" : "hover:text-[#655d67]"
                }`}
              >
                <span>Resources</span>
                <ChevronDown
                  strokeWidth={1.75}
                  className={`h-4 w-4 transition-transform duration-200 ease-out ${
                    openMenu === "resources" ? "rotate-180" : ""
                  }`}
                />
              </button>

              <Link
                href="/pricing"
                onMouseEnter={() => setOpenMenu(null)}
                onClick={() => setOpenMenu(null)}
                className="py-2 hover:text-ink-muted transition-colors"
              >
                Pricing
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3" onMouseEnter={() => setOpenMenu(null)}>
            {!loading && user ? (
              <div className="relative flex items-center gap-2.5">
                <Link
                  href="/workspace"
                  className="whitespace-nowrap inline-flex h-10 items-center rounded-control bg-primary px-5 text-[16px] font-medium text-white shadow-soft transition-colors hover:bg-primary-hover"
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
                  className="whitespace-nowrap inline-flex h-10 items-center rounded-control px-3 text-[16px] font-medium text-ink transition-colors hover:bg-appBg"
                >
                  Log in
                </Link>
                <button
                  type="button"
                  onClick={handleContactSales}
                  className="hidden h-10 items-center whitespace-nowrap rounded-control border border-[#2A222B] bg-white px-5 text-[16px] font-medium text-ink transition-colors hover:bg-appBg xl:inline-flex"
                >
                  Contact sales
                </button>
                <Link
                  href="/signup"
                  className="whitespace-nowrap inline-flex h-10 items-center rounded-control bg-[#262027] px-5 text-[16px] font-medium text-white shadow-soft transition-colors hover:bg-[#3C323E]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>

        {openMenu ? <MegaMenuPanel menu={openMenu} onNavigate={() => setOpenMenu(null)} /> : null}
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

// Footer markup, data and behaviour live in SiteFooter.tsx / footerData.ts (copied from typeform.com/forms).
import { SiteFooter } from "@/components/marketing/SiteFooter";

export function PublicFooter(): React.ReactElement {
  return <SiteFooter />;
}
