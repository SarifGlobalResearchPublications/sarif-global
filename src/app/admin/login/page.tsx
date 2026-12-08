"use client";

import { Suspense, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/admin";
  const resetSent = searchParams.get("reset") === "sent";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }

      router.push(redirectTo.startsWith("/admin") ? redirectTo : "/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-ivory px-4 py-8 sm:py-12">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-soft-grey bg-white shadow-elevated">
        {/* Navy Editorial Header */}
        <div className="relative bg-gradient-to-r from-navy-dark via-navy to-navy-dark px-5 py-5 text-ivory sm:px-7 sm:py-6">
          <div className="flex flex-row items-center justify-center gap-3.5 text-left sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white/95 p-1.5 shadow-sm ring-4 ring-gold/10 sm:h-14 sm:w-14">
              <Image
                src="/images/logo/sarif_logo.png"
                alt="SARIF Logo"
                width={48}
                height={48}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light sm:text-[11px]">
                SARIF Institutional CMS
              </p>
              <h1 className="mt-1 font-heading text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Administrator Sign In
              </h1>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"
          />
        </div>

        <div className="p-6 sm:p-8">
          {resetSent && (
            <div className="mb-4 rounded-lg border border-gold/40 bg-ivory px-4 py-3 font-body text-xs text-navy">
              Password reset instructions have been sent if your email matches
              an active administrator account.
            </div>
          )}

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="font-body text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your administrator email"
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 py-2.5 pl-10 pr-4 font-body text-sm text-navy placeholder:text-charcoal/50 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block font-body text-xs font-semibold uppercase tracking-wider text-navy/80"
                >
                  Password
                </label>
                <Link
                  href="/admin/reset-password"
                  className="font-body text-xs font-medium text-gold hover:text-navy"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 py-2.5 pl-10 pr-10 font-body text-sm text-navy placeholder:text-charcoal/50 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/50 hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-button bg-gradient-to-r from-gold to-gold-light px-6 py-3 font-body text-sm font-semibold text-navy-dark shadow-gold transition-all hover:brightness-105 disabled:opacity-60"
            >
              <span>{loading ? "Signing in..." : "Sign In to Dashboard"}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </form>

          <div className="mt-6 flex flex-col items-center gap-3 border-t border-soft-grey pt-4 text-center font-body text-xs text-charcoal/70 sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-ivory px-2.5 py-1 text-[11px] font-medium text-charcoal/75">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold" />
              <span>Protected by Supabase Auth &amp; RLS</span>
            </span>
            <Link
              href="/"
              className="group inline-flex shrink-0 items-center gap-1.5 font-semibold text-navy transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Website</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ivory font-body text-sm text-navy">
          Loading SARIF Admin...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
