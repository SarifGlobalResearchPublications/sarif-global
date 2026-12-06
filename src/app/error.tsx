"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected runtime errors for observability in production
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-ivory px-5 py-20 sm:px-6">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-navy text-gold-light shadow-sm">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-6 font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Unexpected Error
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-navy sm:text-4xl">
          Something Went Wrong
        </h1>
        <div
          aria-hidden="true"
          className="mx-auto my-5 h-[2px] w-16 bg-gradient-to-r from-transparent via-gold to-transparent"
        />
        <p className="font-body text-sm leading-relaxed text-charcoal/80 sm:text-base">
          An unexpected error occurred while loading this page. Please try
          again or return to the SARIF homepage.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="sarif-btn-gold inline-flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link href="/" className="sarif-btn-outline-navy">
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
