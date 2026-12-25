"use client";

import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  quantity: number;
  max: number;
  min?: number;
  onChange: (quantity: number) => void;
  label: string;
  size?: "sm" | "md";
  disabled?: boolean;
}

export function QuantityStepper({
  quantity,
  max,
  min = 1,
  onChange,
  label,
  size = "sm",
  disabled = false,
}: QuantityStepperProps) {
  const effectiveMax = Math.max(min, max);
  const buttonClass = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const valueWidth = size === "sm" ? "w-7" : "w-10";

  return (
    <div
      role="group"
      aria-label={`Quantity for ${label}`}
      className={`inline-flex items-center rounded-full border border-line bg-white ${
        size === "sm" ? "p-0.5" : "p-1"
      } ${disabled ? "opacity-60" : ""}`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={disabled || quantity <= min}
        aria-label={`Decrease quantity for ${label}`}
        className={`inline-flex ${buttonClass} items-center justify-center rounded-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Minus aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
      <span
        aria-live="polite"
        className={`${valueWidth} text-center text-sm font-semibold text-ink`}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(effectiveMax, quantity + 1))}
        disabled={disabled || quantity >= effectiveMax}
        aria-label={`Increase quantity for ${label}`}
        className={`inline-flex ${buttonClass} items-center justify-center rounded-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Plus aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
