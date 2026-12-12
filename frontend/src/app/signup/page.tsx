"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, EyeOff, Globe } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  AuthShowcasePanel,
  GoogleMark,
  MicrosoftMark,
} from "@/components/auth/AuthShowcasePanel";
import { TypeFormLogo } from "@/components/brand/TypeFormLogo";
import { MarketingThemeToggle } from "@/components/theme/ThemeProvider";
import { ApiError, api } from "@/lib/api";
import { FOOTER_CREDIT, FOOTER_DISCLAIMER } from "@/lib/constants";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage(): React.ReactElement {
  const router = useRouter();
  const { user, loading, applyAuthSession } = useAuth();

  const [oauthNotice, setOauthNotice] = useState<"google" | "microsoft" | null>(null);
  const [showEmailForm, setShowEmailForm] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (!loading && user && !redirectingRef.current) {
      redirectingRef.current = true;
      router.replace("/workspace");
    }
  }, [loading, router, user]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    let valid = true;

    if (!trimmedName) {
      setNameError("Please enter your name.");
      valid = false;
    } else {
      setNameError(null);
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      valid = false;
    } else {
      setEmailError(null);
    }

    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      valid = false;
    } else {
      setPasswordError(null);
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      const session = await api.auth.signup({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      redirectingRef.current = true;
      applyAuthSession(session);
      router.replace("/workspace");
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Could not create account. Please try again.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-ink">
      {/* Left: Dark Showcase Panel matching reference 135528 */}
      <section className="hidden lg:block min-h-screen">
        <AuthShowcasePanel variant="signup" />
      </section>

      {/* Right: White Signup Card */}
      <main className="bg-white flex flex-col justify-between p-5 sm:p-8 min-h-screen">
        {/* Top bar inside right half */}
        <div className="flex items-center justify-between gap-3">
          <span className="h-9 px-3 rounded-[6px] border border-[#D8D6DA] bg-white inline-flex items-center gap-1.5 text-[13px] text-ink select-none">
            <Globe className="h-3.5 w-3.5 text-ink-muted" />
            <span>English</span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
          </span>

          <div className="flex items-center gap-3 text-[13px]">
            <span className="text-ink-muted hidden sm:inline">Already have an account?</span>
            <Link
              href="/login"
              className="h-9 px-3.5 rounded-[6px] border border-[#D8D6DA] bg-white hover:bg-[#FAF9FB] text-[13px] font-medium text-ink inline-flex items-center transition-colors"
            >
              Log in
            </Link>
            <MarketingThemeToggle />
          </div>
        </div>

        {/* Center Signup Card */}
        <div className="w-full max-w-[360px] mx-auto my-auto py-8 space-y-5">
          <div className="flex justify-center">
            <Link href="/">
              <TypeFormLogo size="md" />
            </Link>
          </div>

          <h1 className="text-[22px] font-normal text-ink text-center leading-snug">
            Sign up today. Start with a form, end with a conversation.
          </h1>

          <div className="space-y-2.5 pt-1">
            <div>
              <button
                type="button"
                onClick={() => setOauthNotice((prev) => (prev === "google" ? null : "google"))}
                className="w-full h-11 rounded-[6px] border border-[#D8D6DA] bg-white hover:bg-[#FAF9FB] text-[14px] font-medium text-ink inline-flex items-center justify-center gap-2.5 transition-colors"
              >
                <GoogleMark />
                <span>Sign up with Google</span>
              </button>
              {oauthNotice === "google" ? (
                <p className="mt-1.5 text-[12px] text-ink-muted">
                  Google sign-in is not available in this build, use email
                </p>
              ) : null}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOauthNotice((prev) => (prev === "microsoft" ? null : "microsoft"))
                }
                className="w-full h-11 rounded-[6px] border border-[#D8D6DA] bg-white hover:bg-[#FAF9FB] text-[14px] font-medium text-ink inline-flex items-center justify-center gap-2.5 transition-colors"
              >
                <MicrosoftMark />
                <span>Sign up with Microsoft</span>
              </button>
              {oauthNotice === "microsoft" ? (
                <p className="mt-1.5 text-[12px] text-ink-muted">
                  Microsoft sign-in is not available in this build, use email
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-ink-muted">
            <span className="flex-1 h-px bg-borderSubtle" />
            <span>OR</span>
            <span className="flex-1 h-px bg-borderSubtle" />
          </div>

          {!showEmailForm ? (
            <button
              type="button"
              onClick={() => setShowEmailForm(true)}
              className="w-full h-11 rounded-[6px] bg-primary hover:bg-primary-hover text-white text-[14px] font-medium transition-colors"
            >
              Sign up with email
            </button>
          ) : (
            <form onSubmit={handleSignup} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="signup-name" className="block text-[13px] font-medium text-ink mb-1">
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError(null);
                    setFormError(null);
                  }}
                  placeholder="Alex Morgan"
                  className="w-full h-11 px-3 rounded-[6px] border border-[#D8D6DA] bg-white text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary"
                />
                {nameError ? <p className="mt-1 text-[12px] text-red-600">{nameError}</p> : null}
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-[13px] font-medium text-ink mb-1">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError(null);
                    setFormError(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full h-11 px-3 rounded-[6px] border border-[#D8D6DA] bg-white text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary"
                />
                {emailError ? (
                  <p className="mt-1 text-[12px] text-red-600">{emailError}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-[13px] font-medium text-ink mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError(null);
                      setFormError(null);
                    }}
                    placeholder="At least 8 characters"
                    className="w-full h-11 pl-3 pr-10 rounded-[6px] border border-[#D8D6DA] bg-white text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-ink-muted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {passwordError ? (
                  <p className="mt-1 text-[12px] text-red-600">{passwordError}</p>
                ) : null}
              </div>

              {formError ? (
                <p role="alert" className="text-[12px] text-red-600 font-medium">
                  {formError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-[6px] bg-primary hover:bg-primary-hover text-white text-[14px] font-medium transition-colors disabled:opacity-60"
              >
                {submitting ? "Creating account..." : "Sign up with email"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-ink-subtle">
          {FOOTER_DISCLAIMER} · {FOOTER_CREDIT}
        </p>
      </main>
    </div>
  );
}
