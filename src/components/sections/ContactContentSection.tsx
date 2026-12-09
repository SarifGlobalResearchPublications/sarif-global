"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ListFilter,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  User,
} from "lucide-react";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";

const ENQUIRY_TYPES = [
  "Research & Publication Support",
  "Scientific Writing & Editing",
  "Intellectual Property (IPR)",
  "Data Analytics & Research Software",
  "Academic Collaboration",
  "Membership Enquiry",
  "Seminars, Webinars & Workshops",
  "General Enquiry",
] as const;

interface ContactFormState {
  name: string;
  email: string;
  phone: string;
  enquiryType: string;
  message: string;
}

const INITIAL_FORM_STATE: ContactFormState = {
  name: "",
  email: "",
  phone: "",
  enquiryType: "",
  message: "",
};

/**
 * Contact Information, Social Community links, and Send Us a Message form section
 * matching the institutional design with responsive cards and GSAP choreography.
 */
export function ContactContentSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [formState, setFormState] =
    useState<ContactFormState>(INITIAL_FORM_STATE);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-contact-left]", {
          y: 24,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });

        gsap.from("[data-contact-form]", {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formState,
          website: honeypot,
          consent: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitError(
          data.error || "Unable to send your message. Please try again."
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError("Network error while sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact-form"
      aria-labelledby="contact-info-heading"
      className="relative scroll-mt-20 bg-ivory py-10 sm:py-14 lg:scroll-mt-[5.25rem] lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Left Column: Contact Information & Connect With Us */}
          <div className="space-y-8 lg:col-span-5">
            {/* Block 1: Contact Information */}
            <div>
              <div
                data-contact-left
                className="flex items-center justify-center gap-3 sm:gap-3.5 lg:justify-start"
              >
                <span
                  aria-hidden="true"
                  className="h-[2px] w-6 bg-gold"
                />
                <h2
                  id="contact-info-heading"
                  className="font-heading text-[1.55rem] font-semibold tracking-[-0.015em] text-navy sm:text-[1.75rem]"
                >
                  Contact Information
                </h2>
                <span
                  aria-hidden="true"
                  className="h-px w-10 bg-gradient-to-r from-gold via-gold/50 to-transparent lg:flex-1"
                />
              </div>

              <div className="mt-5 space-y-3.5">
                {/* Email Card */}
                <a
                  href="mailto:globalresearchpublications809@gmail.com"
                  data-contact-left
                  className="group flex items-center gap-4 rounded-[5px] border border-soft-grey bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-gold/30 bg-ivory text-gold transition-colors duration-200 group-hover:border-gold group-hover:bg-gold/10">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-navy sm:text-[15px]">
                      Email Address
                    </p>
                    <p className="mt-0.5 break-all font-body text-sm text-charcoal/85 sm:break-normal">
                      globalresearchpublications809@gmail.com
                    </p>
                  </div>
                </a>

                {/* Phone Card */}
                <a
                  href="tel:+919906851084"
                  data-contact-left
                  className="group flex items-center gap-4 rounded-[5px] border border-soft-grey bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-gold/30 bg-ivory text-gold transition-colors duration-200 group-hover:border-gold group-hover:bg-gold/10">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-navy sm:text-[15px]">
                      Phone Number
                    </p>
                    <p className="mt-0.5 font-body text-sm text-charcoal/85">
                      +91 9906851084
                    </p>
                  </div>
                </a>

                {/* Office Address Card */}
                <div
                  data-contact-left
                  className="flex items-center gap-4 rounded-[5px] border border-soft-grey bg-white p-4 shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-gold/30 bg-ivory text-gold">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-navy sm:text-[15px]">
                      Office Address
                    </p>
                    <p className="mt-0.5 font-body text-sm text-charcoal/85">
                      Budgam, 191111- Jammu and Kashmir
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Block 2: Connect With Us */}
            <div>
              <div
                data-contact-left
                className="flex items-center justify-center gap-3 sm:gap-3.5 lg:justify-start"
              >
                <span
                  aria-hidden="true"
                  className="h-[2px] w-6 bg-gold"
                />
                <h2 className="font-heading text-[1.55rem] font-semibold tracking-[-0.015em] text-navy sm:text-[1.75rem]">
                  Connect With Us
                </h2>
                <span
                  aria-hidden="true"
                  className="h-px w-10 bg-gradient-to-r from-gold via-gold/50 to-transparent lg:flex-1"
                />
              </div>

              <div className="mt-5 space-y-3.5">
                {/* LinkedIn Card */}
                <a
                  href="https://www.linkedin.com/in/global-research-publications-01871a39b?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-contact-left
                  className="group flex items-center gap-4 rounded-[5px] border border-soft-grey bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0A66C2] text-white shadow-sm">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-navy sm:text-[15px]">
                      LinkedIn
                    </p>
                    <p className="mt-0.5 font-body text-xs leading-relaxed text-charcoal/80 sm:text-[13px]">
                      Follow us for updates and academic activities
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-gold transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>

                {/* WhatsApp Community Card */}
                <a
                  href="https://chat.whatsapp.com/IIrMuQvMHqF5DrQMK17qrM"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-contact-left
                  className="group flex items-center gap-4 rounded-[5px] border border-soft-grey bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-white shadow-sm">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.31 20.62C8.76 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 20.15C10.57 20.15 9.12 19.75 7.85 19L7.55 18.82L4.43 19.64L5.26 16.6L5.06 16.29C4.24 14.98 3.81 13.46 3.81 11.91C3.81 7.37 7.5 3.68 12.05 3.68C14.25 3.68 16.32 4.54 17.87 6.09C19.42 7.64 20.28 9.71 20.28 11.92C20.28 16.46 16.59 20.15 12.05 20.15ZM16.57 13.99C16.32 13.87 15.11 13.27 14.88 13.19C14.65 13.11 14.49 13.06 14.32 13.31C14.15 13.56 13.68 14.11 13.54 14.28C13.39 14.45 13.25 14.47 13 14.35C12.75 14.22 11.95 13.96 11.01 13.12C10.27 12.46 9.77 11.65 9.63 11.4C9.49 11.15 9.61 11.02 9.74 10.89C9.85 10.78 9.99 10.6 10.11 10.46C10.23 10.31 10.28 10.21 10.36 10.04C10.44 9.88 10.4 9.73 10.34 9.61C10.28 9.49 9.78 8.28 9.58 7.78C9.38 7.3 9.18 7.36 9.03 7.36C8.89 7.35 8.72 7.35 8.56 7.35C8.39 7.35 8.13 7.41 7.9 7.66C7.68 7.91 7.04 8.5 7.04 9.71C7.04 10.92 7.92 12.09 8.05 12.25C8.17 12.42 9.78 14.9 12.25 15.96C12.84 16.21 13.3 16.36 13.66 16.48C14.25 16.67 14.79 16.64 15.22 16.58C15.7 16.51 16.69 15.98 16.9 15.4C17.1 14.82 17.1 14.32 17.04 14.22C16.98 14.12 16.82 14.06 16.57 13.99Z" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-navy sm:text-[15px]">
                      WhatsApp Community
                    </p>
                    <p className="mt-0.5 font-body text-xs leading-relaxed text-charcoal/80 sm:text-[13px]">
                      Join our community for announcements and programme updates
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-gold transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>

                {/* Instagram Card */}
                <a
                  href="https://www.instagram.com/globalresearchpublications809?evlk=MTU0bWd2Mnp1OTYwdQ=="
                  target="_blank"
                  rel="noopener noreferrer"
                  data-contact-left
                  className="group flex items-center gap-4 rounded-[5px] border border-soft-grey bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-sm font-bold text-navy sm:text-[15px]">
                      Instagram
                    </p>
                    <p className="mt-0.5 font-body text-xs leading-relaxed text-charcoal/80 sm:text-[13px]">
                      Explore highlights, events, and scholarly reels
                    </p>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-gold transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Send Us a Message Form Card */}
          <div className="lg:col-span-7" data-contact-form>
            <div className="rounded-[5px] border border-soft-grey bg-white p-5 shadow-elevated sm:p-8 lg:p-9">
              <h2 className="text-center font-heading text-[1.6rem] font-semibold tracking-[-0.015em] text-navy sm:text-left sm:text-[1.85rem]">
                Send Us a Message
              </h2>

              <p className="mt-2 text-center font-body text-sm leading-relaxed text-charcoal/80 sm:text-left sm:text-[15px]">
                Have a question, suggestion or collaboration idea? Fill out the
                form below and we&apos;ll get back to you soon.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-[5px] border border-gold/45 bg-ivory p-6 text-center sm:p-8">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/20 text-navy">
                    <CheckCircle2
                      className="h-6 w-6 text-gold"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-semibold text-navy">
                    Enquiry Ready
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/85">
                    Thank you,{" "}
                    <span className="font-semibold text-navy">
                      {formState.name}
                    </span>
                    . Your{" "}
                    <span className="font-medium text-navy">
                      {formState.enquiryType}
                    </span>{" "}
                    message has been recorded. You can also reach us directly at{" "}
                    <a
                      href={`mailto:globalresearchpublications809@gmail.com?subject=${encodeURIComponent(
                        `SARIF Enquiry: ${formState.enquiryType}`
                      )}&body=${encodeURIComponent(
                        `Name: ${formState.name}\nEmail: ${formState.email}\nPhone: ${formState.phone || "N/A"}\n\n${formState.message}`
                      )}`}
                      className="font-semibold text-gold underline underline-offset-2 hover:text-navy"
                    >
                      globalresearchpublications809@gmail.com
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormState(INITIAL_FORM_STATE);
                    }}
                    className="mt-5 inline-flex items-center justify-center rounded-[5px] border border-navy px-5 py-2 font-body text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                    <div className="rounded-[5px] border border-red-200 bg-red-50 px-4 py-2.5 font-body text-xs text-red-700">
                      {submitError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Your Name */}
                    <div className="relative">
                      <label htmlFor="contact-name" className="sr-only">
                        Your Name
                      </label>
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Your Name *"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/40 py-3 pl-10 pr-4 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>

                    {/* Your Email */}
                    <div className="relative">
                      <label htmlFor="contact-email" className="sr-only">
                        Your Email
                      </label>
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-email"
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
                        placeholder="Your Email *"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/40 py-3 pl-10 pr-4 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Phone Number */}
                    <div className="relative">
                      <label htmlFor="contact-phone" className="sr-only">
                        Phone Number
                      </label>
                      <Phone
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="Phone Number"
                        className="w-full rounded-[5px] border border-soft-grey bg-ivory/40 py-3 pl-10 pr-4 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>

                    {/* Enquiry Type */}
                    <div className="relative">
                      <label htmlFor="contact-enquiry" className="sr-only">
                        Enquiry Type
                      </label>
                      <ListFilter
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45"
                        aria-hidden="true"
                      />
                      <select
                        id="contact-enquiry"
                        name="enquiryType"
                        required
                        value={formState.enquiryType}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            enquiryType: e.target.value,
                          }))
                        }
                        className="w-full appearance-none rounded-[5px] border border-soft-grey bg-ivory/40 py-3 pl-10 pr-10 font-body text-sm text-navy transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold invalid:text-charcoal/55"
                      >
                        <option value="" disabled>
                          Enquiry Type *
                        </option>
                        {ENQUIRY_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/60"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Your Message */}
                  <div className="relative">
                    <label htmlFor="contact-message" className="sr-only">
                      Your Message
                    </label>
                    <MessageSquare
                      className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-navy/45"
                      aria-hidden="true"
                    />
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                      placeholder="Your Message *"
                      className="w-full resize-y rounded-[5px] border border-soft-grey bg-ivory/40 py-3 pl-10 pr-4 font-body text-sm text-navy placeholder:text-charcoal/55 transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex w-full items-center justify-center gap-2.5 rounded-[5px] bg-gradient-to-r from-gold to-gold-light px-7 py-3.5 font-body text-sm font-semibold tracking-wide text-navy-dark shadow-gold transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    <span>{submitting ? "Sending Message..." : "Send Message"}</span>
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
      </div>
    </section>
  );
}
