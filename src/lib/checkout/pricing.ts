export type CouponDiscountType = "percentage" | "fixed";

export interface AppliedCoupon {
  code: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
}

export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateCouponDiscount(
  coupon: AppliedCoupon,
  subtotal: number,
): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0) return 0;
  if (subtotal < coupon.minOrderAmount) return 0;

  let discount: number;

  if (coupon.discountType === "percentage") {
    discount = roundCurrency((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount !== null) {
      discount = Math.min(discount, coupon.maxDiscountAmount);
    }
  } else {
    discount = Math.min(coupon.discountValue, subtotal);
  }

  return Math.max(0, roundCurrency(discount));
}

export function calculateDeliveryFee(
  subtotal: number,
  deliveryFee: number,
  freeDeliveryThreshold: number,
): number {
  const fee =
    Number.isFinite(deliveryFee) && deliveryFee > 0 ? deliveryFee : 0;
  const threshold =
    Number.isFinite(freeDeliveryThreshold) && freeDeliveryThreshold > 0
      ? freeDeliveryThreshold
      : 0;

  if (threshold === 0) return 0;
  if (subtotal >= threshold) return 0;
  return fee;
}
