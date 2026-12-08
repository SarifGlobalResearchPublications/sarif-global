"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";

export default function AdminResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to send reset email.");
        return;
      }
      setSentMessage(data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-soft-grey bg-white p-6 shadow-elevated sm:p-8">
        <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          SARIF Admin Security
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-navy">
          Reset Password
        </h1>
        <p className="mt-2 font-body text-sm text-charcoal/75">
          Enter your administrator email address to receive a secure password
          reset link.
        </p>

        {sentMessage ? (
          <div className="mt-6 rounded-lg border border-gold/40 bg-ivory p-5">
            <div className="flex items-center gap-2 text-navy">
              <CheckCircle2 className="h-5 w-5 text-gold" />
              <span className="font-heading text-base font-semibold">
                Check Your Inbox
              </span>
            </div>
            <p className="mt-2 font-body text-sm text-charcoal/80">
              {sentMessage}
            </p>
            <Link
              href="/admin/login"
              className="mt-4 inline-flex items-center gap-1.5 font-body text-sm font-semibold text-navy hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-body text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Administrator email address"
                className="w-full rounded-button border border-soft-grey bg-ivory/40 py-2.5 pl-10 pr-4 font-body text-sm text-navy focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-button bg-navy px-5 py-2.5 font-body text-sm font-semibold text-white hover:bg-navy-dark disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 font-body text-xs font-medium text-navy/75 hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
