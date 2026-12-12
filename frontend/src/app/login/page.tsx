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
import { DEMO_CREDENTIALS, FOOTER_CREDIT, FOOTER_DISCLAIMER } from "@/lib/constants";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage(): React.ReactElement {
  const router = useRouter();
  const { user, loading, applyAuthSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [oauthNotice, setOauthNotice] = useState<"google" | "microsoft" | null>(null);
  const [helpNotice, setHelpNotice] = useState<string | null>(null);
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (!loading && user && !redirectingRef.current) {
      redirectingRef.current = true;
      router.replace("/workspace");
    }
  }, [loading, router, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    let valid = true;
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!password) {
      setPasswordError("Please enter your password.");
      valid = false;
    } else {
      setPasswordError(null);
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      const session = await api.auth.login({ email: trimmedEmail, password });
      redirectingRef.current = true;
      applyAuthSession(session);
      router.replace("/workspace");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not log in. Please try again.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormError(null);
    setEmailError(null);
    setPasswordError(null);
    setSubmitting(true);
    try {
      const session = await api.auth.login({
        email: DEMO_CREDENTIALS.email,
        password: DEMO_CREDENTIALS.password,
      });
      redirectingRef.current = true;
      applyAuthSession(session);
      router.replace("/workspace");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Demo login failed.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      {/* Top Bar matching reference 135511 */}
      <header className="h-14 bg-white border-b border-borderSubtle px-5 flex items-center justify-between">
        <Link href="/" className="shrink-0">
          <TypeFormLogo />
        </Link>

        <div className="flex items-center gap-4 text-[13px]">
          <div className="hidden sm:flex items-center gap-1.5 text-ink-muted">
            <span>Have a question?</span>
            <button
              type="button"
              onClick={() =>
                setHelpNotice((prev) =>
                  prev ? null : "Use creator@example.com or sign up with email."
                )
              }
              className="text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              Contact us
            </button>
          </div>

          <span className="h-8 px-3 rounded-[6px] border border-[#D8D6DA] bg-white inline-flex items-center gap-1.5 text-[12px] text-ink select-none">
            <Globe className="h-3.5 w-3.5 text-ink-muted" />
            <span>English</span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
          </span>

          <MarketingThemeToggle />
        </div>
      </header>

      {helpNotice ? (
        <div className="bg-appBg border-b border-borderSubtle px-5 py-2 text-center text-[12px] text-ink-muted">
          {helpNotice}
        </div>
      ) : null}

      {/* Split Screen */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        {/* Left: Light Login Column */}
        <main className="bg-[#FAF9FB] flex flex-col justify-between px-6 py-10">
          <div className="w-full max-w-[360px] mx-auto my-auto space-y-5">
            <div className="space-y-1.5">
              <h1 className="text-[24px] font-normal text-ink tracking-tight">Log in</h1>
              <p className="text-[14px] text-ink-muted leading-snug">
                Build forms, gather responses, and automate your workflows.
              </p>
            </div>

            <div className="space-y-2.5">
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOauthNotice((prev) => (prev === "google" ? null : "google"))
                  }
                  className="w-full h-11 rounded-[6px] border border-[#D8D6DA] bg-white hover:bg-[#F7F7F8] text-[14px] font-medium text-ink inline-flex items-center justify-center gap-2.5 transition-colors"
                >
                  <GoogleMark />
                  <span>Continue with Google</span>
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
                  className="w-full h-11 rounded-[6px] border border-[#D8D6DA] bg-white hover:bg-[#F7F7F8] text-[14px] font-medium text-ink inline-flex items-center justify-center gap-2.5 transition-colors"
                >
                  <MicrosoftMark />
                  <span>Continue with Microsoft</span>
                </button>
                {oauthNotice === "microsoft" ? (
                  <p className="mt-1.5 text-[12px] text-ink-muted">
                    Microsoft sign-in is not available in this build, use email
                  </p>
                ) : null}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5 pt-1">
              <div>
                <label htmlFor="login-email" className="block text-[13px] font-medium text-ink mb-1">
                  Email
                </label>
                <input
                  id="login-email"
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
                  htmlFor="login-password"
                  className="block text-[13px] font-medium text-ink mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError(null);
                      setFormError(null);
                    }}
                    placeholder="Enter your password"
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
                {submitting ? "Signing in..." : "Continue with email"}
              </button>
            </form>

            <div className="text-center space-y-4">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleDemoLogin()}
                className="text-[13px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted disabled:opacity-60"
              >
                Continue as demo account
              </button>

              <div className="border-t border-borderSubtle pt-4 text-[13px] text-ink-muted">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
                  Sign up
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] text-ink-subtle pt-6">
            {FOOTER_DISCLAIMER} · {FOOTER_CREDIT}
          </p>
        </main>

        {/* Right: Dark Showcase Panel */}
        <section className="hidden lg:block min-h-[calc(100vh-56px)]">
          <AuthShowcasePanel variant="login" />
        </section>
      </div>
    </div>
  );
}
