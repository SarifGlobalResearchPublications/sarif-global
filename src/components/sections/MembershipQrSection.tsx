"use client";

import Image from "next/image";
import { ArrowRight, CheckCircle2, QrCode } from "lucide-react";
import { useJoinModal } from "@/components/common/JoinModalProvider";

const REGISTRATION_STEPS = [
  "Open your smartphone camera or QR scanner app and scan the code.",
  "Fill in your academic background, institution, and membership category.",
  "Submit your registration to connect with the SARIF research network.",
] as const;

/**
 * Modern, responsive QR code registration section for the Membership page.
 */
export function MembershipQrSection() {
  const { openJoinModal } = useJoinModal();

  return (
    <section
      id="membership-qr"
      aria-labelledby="membership-qr-heading"
      className="bg-ivory py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-xl border border-soft-grey bg-white p-6 shadow-card sm:p-8 lg:p-12">
          {/* Subtle Top Gold Accent */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-navy via-gold to-navy"
          />

          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-12">
            {/* Left Content */}
            <div className="text-center md:col-span-7 md:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-ivory px-3.5 py-1">
                <QrCode className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-navy">
                  SCAN TO BECOME A SARIF MEMBER
                </span>
              </div>

              <h2
                id="membership-qr-heading"
                className="mt-3 font-heading text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:text-[2.15rem] lg:text-[2.45rem]"
              >
                Membership Registration
              </h2>

              <div
                aria-hidden="true"
                className="mx-auto my-4 h-[2px] w-14 bg-gold md:mx-0"
              />

              <p className="mx-auto max-w-xl font-body text-sm leading-relaxed text-charcoal/85 md:mx-0 sm:text-base">
                Register seamlessly on your mobile device by scanning the official
                SARIF QR code below, or apply directly online.
              </p>

              <ul className="mt-5 space-y-2.5 text-left">
                {REGISTRATION_STEPS.map((step) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 font-body text-xs text-charcoal/85 sm:text-sm"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
                <button
                  type="button"
                  onClick={openJoinModal}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-button bg-navy px-6 py-3 font-body text-sm font-semibold text-white transition-all hover:bg-navy-dark sm:w-auto"
                >
                  <span>Apply Online Directly</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Right QR Code Card */}
            <div className="flex justify-center md:col-span-5 md:justify-end">
              <div className="relative flex w-full max-w-[260px] flex-col items-center rounded-xl border border-gold/45 bg-ivory/70 p-5 shadow-elevated sm:max-w-[290px] sm:p-6">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-soft-grey bg-white p-2.5 shadow-sm">
                  <Image
                    src="/images/others/scan_qr_code.png"
                    alt="Scan QR code to become a SARIF member — Membership Registration"
                    fill
                    sizes="(min-width: 640px) 260px, 220px"
                    className="object-contain p-2"
                  />
                </div>
                <p className="mt-3.5 text-center font-heading text-sm font-semibold text-navy">
                  Membership Registration
                </p>
                <p className="mt-0.5 text-center font-body text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
                  Scan with Camera
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
