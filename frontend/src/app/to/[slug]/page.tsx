"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { RespondentFlow } from "@/components/respondent/RespondentFlow";
import { APP_NAME, FOOTER_DISCLAIMER } from "@/lib/constants";
import { ApiError, api } from "@/lib/api";
import type { PublicForm } from "@/lib/types";

export default function PublicFormPage(): React.ReactElement {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [form, setForm] = useState<PublicForm | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const trackedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage(null);

    api.publicForms
      .get(slug)
      .then((data) => {
        if (!active) return;
        setForm(data);
        if (trackedSlugRef.current !== slug) {
          trackedSlugRef.current = slug;
          void api.publicForms.recordView(slug).catch(() => {});
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof ApiError
            ? err.message
            : "This form is unavailable or could not be loaded.";
        setErrorMessage(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-marketingBg flex flex-col justify-between p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-lg space-y-4 animate-pulse">
            <div className="h-7 w-2/3 rounded bg-borderSubtle" />
            <div className="h-5 w-1/2 rounded bg-borderSubtle" />
            <div className="h-10 w-36 rounded-control bg-borderSubtle mt-4" />
          </div>
        </div>
        <p className="text-center text-[12px] text-ink-muted">
          {APP_NAME} · {FOOTER_DISCLAIMER}
        </p>
      </div>
    );
  }

  if (errorMessage || !form) {
    return (
      <div className="min-h-screen bg-marketingBg flex flex-col justify-between p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-md w-full rounded-card border border-borderSubtle bg-surface p-8 text-center shadow-soft">
            <div className="mx-auto h-11 w-11 rounded-card bg-appBg text-ink-muted inline-flex items-center justify-center">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-[18px] font-semibold text-ink">
              This form isn&apos;t accepting responses
            </h1>
            <p className="mt-1.5 text-[13px] text-ink-muted">
              {errorMessage ?? "It may still be a draft or the link may be incorrect."}
            </p>
            <div className="mt-5">
              <Link
                href="/"
                className="inline-flex items-center rounded-control bg-primary px-4 py-2 text-[13px] font-medium text-white hover:bg-primary-hover transition-colors"
              >
                Go to {APP_NAME}
              </Link>
            </div>
          </div>
        </div>
        <footer className="text-center text-[12px] text-ink-muted">
          {APP_NAME} · {FOOTER_DISCLAIMER}
        </footer>
      </div>
    );
  }

  return <RespondentFlow form={form} />;
}
