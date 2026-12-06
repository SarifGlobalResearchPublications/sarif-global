import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "gold" | "navy" | "outline-gold" | "outline-navy";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: "sarif-btn-gold",
  navy: "sarif-btn-navy",
  "outline-gold": "sarif-btn-outline-gold",
  "outline-navy": "sarif-btn-outline-navy",
};

/**
 * Reusable SARIF design system button supporting primary gold, navy, and outline variants.
 */
export function Button({
  variant = "gold",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}
