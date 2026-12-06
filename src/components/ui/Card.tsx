import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CardVariant = "light" | "navy";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

const CARD_CLASSES: Record<CardVariant, string> = {
  light: "sarif-card",
  navy: "sarif-card-navy",
};

/**
 * Reusable SARIF surface card with editorial spacing, border radius, and soft elevation.
 */
export function Card({
  variant = "light",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div className={cn(CARD_CLASSES[variant], className)} {...props}>
      {children}
    </div>
  );
}
