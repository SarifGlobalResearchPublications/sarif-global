"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Mail,
  MessageSquare,
  Phone,
  User,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";

interface JoinModalContextValue {
  readonly openJoinModal: () => void;
  readonly closeJoinModal: () => void;
}

const JoinModalContext = createContext<JoinModalContextValue | null>(null);

export function useJoinModal(): JoinModalContextValue {
  const ctx = useContext(JoinModalContext);
  if (!ctx) {
    throw new Error("useJoinModal must be used within a JoinModalProvider");
  }
  return ctx;
}

const MEMBERSHIP_OPTIONS = [
  "Student / Research Scholar Member",
  "Researcher Member",
  "Academic / Faculty Member",
  "Professional Member",
  "Annual Member",
  "Life Member",
  "Institutional Member",
] as const;

interface JoinFormState {
  fullName: string;
  email: string;
  phone: string;
  institution: string;
  category: string;
  note: string;
}

const INITIAL_JOIN_STATE: JoinFormState = {
  fullName: "",
  email: "",
  phone: "",
  institution: "",
  category: "",
  note: "",
};

/**
 * Provides global Join SARIF modal state and renders the responsive
 * membership application popup dialog.
 */
export function JoinModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [formState, setFormState] = useState<JoinFormState>(INITIAL_JOIN_STATE);

  const openJoinModal = useCallback(() => {
    setSubmitted(false);
    setSubmitError(null);
    setIsOpen(true);
  }, []);

  const closeJoinModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/public/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formState,
          website: honeypot,
          consent: true,
          source: "website_modal",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitError(
          data.error || "Unable to submit application. Please try again."
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <JoinModalContext.Provider value={{ openJoinModal, closeJoinModal }}>
      {children}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-sarif-modal-title"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Blurred Dark Navy Backdrop */}
          <div
            aria-hidden="true"
            onClick={closeJoinModal}
            className="absolute inset-0 bg-navy-dark/65 backdrop-blur-sm transition-opacity"
          />

          {/* Responsive Modal Card */}
          <div className="sarif-loader-enter relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-gold/30 bg-white shadow-elevated">
            {/* Deep Navy Editorial Header */}
            <div className="relative bg-gradient-to-r from-navy-dark via-navy to-navy-dark px-5 py-5 text-ivory sm:px-7 sm:py-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white/95 p-1.5 shadow-sm">
                    <Image
                      src="/images/logo/sarif_logo.png"
                      alt={`${siteConfig.shortName} logo`}
                      width={40}
                      height={40}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light sm:text-[11px]">
                      SARIF Membership
                    </p>
                    <h2
                      id="join-sarif-modal-title"
                      className="mt-0.5 font-heading text-xl font-semibold text-white sm:text-2xl"
                    >
                      Join the SARIF Community
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeJoinModal}
                  aria-label="Close membership form"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory transition-colors hover:border-gold hover:bg-white/15 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"
              />
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-7">
              {submitted ? (
                <div className="rounded-lg border border-gold/40 bg-ivory p-6 text-center sm:p-7">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/20">
                    <CheckCircle2
                      className="h-6 w-6 text-gold"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-semibold text-navy">
                    Application Received
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/85">
                    Thank you,{" "}
                    <span className="font-semibold text-navy">
                      {formState.fullName}
                    </span>
                    ! Your{" "}
                    <span className="font-medium text-navy">
                      {formState.category}
                    </span>{" "}
                    request has been recorded. You may also send it directly via{" "}
                    <a
                      href={`mailto:globalresearchpublications809@gmail.com?subject=${encodeURIComponent(
                        `SARIF Membership Application: ${formState.category}`
                      )}&body=${encodeURIComponent(
                        `Name: ${formState.fullName}\nEmail: ${formState.email}\nPhone: ${formState.phone}\nInstitution: ${formState.institution || "N/A"}\nCategory: ${formState.category}\n\n${formState.note || ""}`
                      )}`}
                      className="font-semibold text-gold underline underline-offset-2 hover:text-navy"
                    >
                      email
                    </a>
                    .
                  </p>
                  <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        setFormState(INITIAL_JOIN_STATE);
                        setSubmitted(false);
                      }}
                      className="inline-flex items-center justify-center rounded-[5px] border border-navy px-5 py-2.5 font-body text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
                    >
                      Submit Another
                    </button>
                    <button
                      type="button"
                      onClick={closeJoinModal}
                      className="inline-flex items-center justify-center rounded-[5px] bg-gradient-to-r from-gold to-gold-light px-6 py-2.5 font-body text-sm font-semibold text-navy-dark shadow-gold transition-all hover:brightness-105"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Honeypot anti-spam field */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />
                  {submitError && (
                    <div className="rounded-[5px] border border-red-200 bg-red-50 px-3.5 py-2.5 font-body text-xs text-red-700">
                      {submitError}
                    </div>
                  )}
                  <p className="font-body text-sm leading-relaxed text-charcoal/80">
                    Fill in your details below to apply for SARIF membership and
                    connect with our multidisciplinary research network.
                  </p>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {/* Full Name */}
                    <div className="relative">
                      <label htmlFor="join-name" className="sr-only">
                        Full Name
                      </label>
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="join-name"
                        name="fullName"
                        type="text"
                        required
                        value={formState.fullName}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            fullName: e.target.value,
                          }))
                        }
                        placeholder="Full Name *"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/45 py-2.5 pl-10 pr-3.5 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>

                    {/* Email Address */}
                    <div className="relative">
                      <label htmlFor="join-email" className="sr-only">
                        Email Address
                      </label>
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="join-email"
                        name="email"
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="Email Address *"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/45 py-2.5 pl-10 pr-3.5 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {/* Phone / WhatsApp */}
                    <div className="relative">
                      <label htmlFor="join-phone" className="sr-only">
                        Phone or WhatsApp Number
                      </label>
                      <Phone
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="join-phone"
                        name="phone"
                        type="tel"
                        required
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="Phone / WhatsApp *"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/45 py-2.5 pl-10 pr-3.5 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>

                    {/* Institution / Organization */}
                    <div className="relative">
                      <label htmlFor="join-institution" className="sr-only">
                        Institution or Organization
                      </label>
                      <Building2
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="join-institution"
                        name="institution"
                        type="text"
                        value={formState.institution}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            institution: e.target.value,
                          }))
                        }
                        placeholder="Institution / Organization"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/45 py-2.5 pl-10 pr-3.5 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>
                  </div>

                  {/* Membership Category */}
                  <div className="relative">
                    <label htmlFor="join-category" className="sr-only">
                      Membership Category
                    </label>
                    <GraduationCap
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                      aria-hidden="true"
                    />
                    <select
                      id="join-category"
                      name="category"
                      required
                      value={formState.category}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="w-full appearance-none rounded-[5px] border border-soft-grey bg-ivory/45 py-2.5 pl-10 pr-10 font-body text-sm text-navy transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold invalid:text-charcoal/55"
                    >
                      <option value="" disabled>
                        Select Membership Category *
                      </option>
                      {MEMBERSHIP_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/60"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Research Area / Note */}
                  <div className="relative">
                    <label htmlFor="join-note" className="sr-only">
                      Research Interest or Brief Note
                    </label>
                    <MessageSquare
                      className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-navy/45"
                      aria-hidden="true"
                    />
                    <textarea
                      id="join-note"
                      name="note"
                      rows={3}
                      value={formState.note}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          note: e.target.value,
                        }))
                      }
                      placeholder="Area of research / academic interest (optional)"
                      className="w-full resize-none rounded-[5px] border border-soft-grey bg-ivory/45 py-2.5 pl-10 pr-3.5 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex w-full items-center justify-center gap-2.5 rounded-[5px] bg-gradient-to-r from-gold to-gold-light px-6 py-3 font-body text-sm font-semibold tracking-wide text-navy-dark shadow-gold transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Submitting Application..."
                        : "Submit Membership Application"}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </JoinModalContext.Provider>
  );
}
