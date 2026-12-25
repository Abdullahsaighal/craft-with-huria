import type { AppliedCoupon } from "./pricing";
import type {
  CheckoutFieldErrors,
  PaymentMethod,
} from "./validation";

export interface PlacedOrder {
  orderNumber: string;
  confirmationToken: string | null;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  couponCode: string | null;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
}

export interface PlaceOrderState {
  error: string | null;
  fieldErrors: CheckoutFieldErrors;
  success: PlacedOrder | null;
}

export type CouponApplyResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };
