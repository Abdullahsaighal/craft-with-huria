import { formatOrderDate } from "@/lib/orders/display";

export function formatAdminDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatAdminDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const formatted = formatOrderDate(value);
  return formatted || "—";
}

export type CouponStatus =
  | "active"
  | "inactive"
  | "scheduled"
  | "expired"
  | "exhausted";

export function getCouponStatus(coupon: {
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
}): CouponStatus {
  if (!coupon.isActive) return "inactive";
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return "exhausted";
  }

  const now = Date.now();
  if (coupon.startsAt) {
    const starts = new Date(coupon.startsAt).getTime();
    if (!Number.isNaN(starts) && now < starts) return "scheduled";
  }
  if (coupon.expiresAt) {
    const expires = new Date(coupon.expiresAt).getTime();
    if (!Number.isNaN(expires) && now >= expires) return "expired";
  }
  return "active";
}

export const couponStatusLabels: Record<CouponStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  scheduled: "Scheduled",
  expired: "Expired",
  exhausted: "Used up",
};
