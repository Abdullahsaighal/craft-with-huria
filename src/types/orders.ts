import type { PaymentMethod } from "@/lib/checkout/validation";

export const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export const paymentStatuses = [
  "pending",
  "paid",
  "failed",
  "refunded",
] as const;

export type PaymentStatus = (typeof paymentStatuses)[number];

export interface OrderItemSummary {
  id: string;
  productId: string | null;
  productName: string;
  productSlug: string | null;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  selectedSize: string | null;
  selectedColor: string | null;
  lineTotal: number;
}

export interface OrderDetails {
  orderNumber: string;
  createdAt: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  province: string | null;
  postalCode: string | null;
  country: string;
  notes: string | null;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  couponCode: string | null;
  items: OrderItemSummary[];
}

export type OrderLookupResult =
  | { status: "found"; order: OrderDetails }
  | { status: "not_found" }
  | { status: "unavailable" };

export interface TrackOrderFieldErrors {
  orderNumber?: string;
  contact?: string;
}

export type TrackOrderStatus =
  | "idle"
  | "found"
  | "not_found"
  | "unavailable";

export interface TrackOrderState {
  status: TrackOrderStatus;
  error: string | null;
  fieldErrors: TrackOrderFieldErrors;
  order: OrderDetails | null;
}
