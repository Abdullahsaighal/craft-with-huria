import type { PaymentMethod } from "@/lib/checkout/validation";
import type { OrderStatus, PaymentStatus } from "@/types/orders";

export type OrderProgressStatus = Exclude<OrderStatus, "cancelled">;

export const orderProgressSteps: ReadonlyArray<{
  status: OrderProgressStatus;
  label: string;
  description: string;
}> = [
  {
    status: "pending",
    label: "Order placed",
    description: "We received your order and will confirm it shortly.",
  },
  {
    status: "confirmed",
    label: "Confirmed",
    description: "Our team has confirmed your order.",
  },
  {
    status: "processing",
    label: "Processing",
    description: "Your items are being packed and prepared.",
  },
  {
    status: "shipped",
    label: "Shipped",
    description: "Your parcel is on its way to you.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Your order has been delivered. Thank you for shopping with us.",
  },
];

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const orderStatusHeadlines: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Order confirmed",
  processing: "Your order is being prepared",
  shipped: "Your order is on the way",
  delivered: "Order delivered",
  cancelled: "Order cancelled",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: "Payment pending",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  bank_transfer: "Bank Transfer",
};

export function getOrderProgressIndex(status: OrderStatus): number {
  if (status === "cancelled") return -1;
  const index = orderProgressSteps.findIndex(
    (step) => step.status === status,
  );
  return index >= 0 ? index : 0;
}

export function formatOrderDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
