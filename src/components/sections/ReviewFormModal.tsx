"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Star, X } from "lucide-react";
import { cn } from "@/lib/cn";

const QUOTE_MIN = 20;
const QUOTE_MAX = 1200;

const INPUT_CLASS =
  "w-full rounded-button border border-soft-grey bg-ivory/40 px-3.5 py-2.5 font-body text-sm text-navy placeholder:text-charcoal/50 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold";
const LABEL_CLASS =
  "mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80";

interface ReviewFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReviewFormModal({ open, onClose }: ReviewFormModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [quote, setQuote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, must stay empty
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    onClose();
    // Reset after the dialog is closed so a fresh form shows next time.
    if (done) {
      setName("");
      setRole("");
      setDiscipline("");
      setRating(0);
      setQuote("");
      setDone(false);
    }
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
    if (quote.trim().length < QUOTE_MIN) {
      setError(`Please write at least ${QUOTE_MIN} characters in your review.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, discipline, rating, quote, website }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Unable to submit your review.");
      }
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const shownRating = hoverRating || rating;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/80 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-card border-2 border-gold/60 bg-white p-6 shadow-elevated sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close review form"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-soft-grey bg-white text-navy transition-colors hover:bg-navy hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {done ? (
          <div className="py-6 text-center">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-gold"
              aria-hidden="true"
            />
            <h3
              id="review-form-title"
              className="mt-4 font-heading text-2xl font-bold text-navy"
            >
              Thank you for your review
            </h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/80">
              Your review has been received and will appear on the website once
              our team approves it.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 rounded-button bg-gold px-6 py-2.5 font-body text-sm font-semibold text-navy-dark transition-colors hover:bg-gold-light"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h3
              id="review-form-title"
              className="pr-10 font-heading text-2xl font-bold text-navy"
            >
              Write a Review
            </h3>
            <p className="mt-1 font-body text-sm text-charcoal/75">
              Share your experience with SARIF. Reviews are published after
              approval.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="review-name" className={LABEL_CLASS}>
                  Your Name
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Jane Doe"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="review-role" className={LABEL_CLASS}>
                    Role
                  </label>
                  <input
                    id="review-role"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. PhD Research Scholar"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="review-discipline" className={LABEL_CLASS}>
                    Discipline
                  </label>
                  <input
                    id="review-discipline"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value)}
                    placeholder="e.g. Life Sciences"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <fieldset>
                <legend className={LABEL_CLASS}>Rating</legend>
                <div
                  className="flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoverRating(value)}
                      aria-label={`${value} star${value > 1 ? "s" : ""}`}
                      aria-pressed={rating === value}
                      className="rounded p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <Star
                        className={cn(
                          "h-7 w-7 transition-colors",
                          value <= shownRating
                            ? "fill-gold text-gold"
                            : "text-navy/25"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="review-quote" className={LABEL_CLASS}>
                  Your Review
                </label>
                <textarea
                  id="review-quote"
                  required
                  rows={5}
                  minLength={QUOTE_MIN}
                  maxLength={QUOTE_MAX}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Tell us how SARIF helped your research journey..."
                  className={cn(INPUT_CLASS, "resize-y")}
                />
                <p className="mt-1 text-right font-body text-[11px] text-charcoal/60">
                  {quote.length} / {QUOTE_MAX}
                </p>
              </div>

              {/* Honeypot: hidden from people, bots tend to fill it. */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
              >
                <label htmlFor="review-website">Website</label>
                <input
                  id="review-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-button border border-red-200 bg-red-50 px-3 py-2 font-body text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-5 py-3 font-body text-sm font-semibold text-navy-dark shadow-gold transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                "Submit Review"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
