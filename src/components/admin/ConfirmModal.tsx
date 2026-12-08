"use client";

import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[90] !mt-0 flex h-screen w-screen items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onCancel}
        className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                danger ? "bg-red-100 text-red-700" : "bg-gold/20 text-navy"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-navy">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="text-charcoal/50 hover:text-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 font-body text-sm leading-relaxed text-charcoal/85">
          {message}
        </p>

        <div className="mt-6 flex flex-col-reverse justify-end gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-button border border-soft-grey bg-white px-4 py-2 font-body text-sm font-medium text-charcoal hover:bg-ivory"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-button px-4 py-2 font-body text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
              danger
                ? "bg-red-600 hover:bg-red-700"
                : "bg-navy hover:bg-navy-dark"
            }`}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
