import { siteConfig } from "@/config/site";

export const ADVANCE_PAYMENT_PERCENT = siteConfig.advancePaymentPercent;

export function getAdvancePaymentAmount(total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.round((total * ADVANCE_PAYMENT_PERCENT) / 100);
}

export function getRemainingPaymentAmount(total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, total - getAdvancePaymentAmount(total));
}
