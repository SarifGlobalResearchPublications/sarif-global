import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-ivory px-5 py-20 sm:px-6">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-navy text-gold-light shadow-sm">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-6 font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Error 404
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-navy sm:text-4xl">
          Page Not Found
        </h1>
        <div
          aria-hidden="true"
          className="mx-auto my-5 h-[2px] w-16 bg-gradient-to-r from-transparent via-gold to-transparent"
        />
        <p className="font-body text-sm leading-relaxed text-charcoal/80 sm:text-base">
          The page you are looking for may have been moved, renamed, or is
          currently unavailable. Return to the SARIF homepage to explore our
          research initiatives, services, and membership programs.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className="sarif-btn-gold inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link href="/contact" className="sarif-btn-outline-navy">
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
}
