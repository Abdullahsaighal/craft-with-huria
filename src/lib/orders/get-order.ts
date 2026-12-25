import "server-only";

import type { PaymentMethod } from "@/lib/checkout/validation";
import {
  contactMatchesOrder,
  isUuid,
  isValidOrderNumber,
  normalizeContact,
  normalizeOrderNumber,
} from "@/lib/orders/lookup";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseServiceConfigured } from "@/lib/supabase/config";
import {
  orderStatuses,
  paymentStatuses,
  type OrderDetails,
  type OrderItemSummary,
  type OrderLookupResult,
  type OrderStatus,
  type PaymentStatus,
} from "@/types/orders";

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  province: string | null;
  postal_code: string | null;
  country: string;
  notes: string | null;
  payment_method: string;
  payment_status: string;
  order_status: string;
  subtotal: number | string | null;
  discount_amount: number | string | null;
  delivery_fee: number | string | null;
  total: number | string | null;
  coupon_code: string | null;
  created_at: string;
}

interface OrderItemRow {
  id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string | null;
  image_url: string | null;
  unit_price: number | string | null;
  quantity: number | string | null;
  selected_size: string | null;
  selected_color: string | null;
  line_total: number | string | null;
}

function toAmount(value: unknown): number {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : 0;
}

function toText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toNullableText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function toOrderStatus(value: unknown): OrderStatus {
  return typeof value === "string" &&
    (orderStatuses as readonly string[]).includes(value)
    ? (value as OrderStatus)
    : "pending";
}

function toPaymentStatus(value: unknown): PaymentStatus {
  return typeof value === "string" &&
    (paymentStatuses as readonly string[]).includes(value)
    ? (value as PaymentStatus)
    : "pending";
}

function toPaymentMethod(value: unknown): PaymentMethod {
  return value === "bank_transfer" ? "bank_transfer" : "cod";
}

function mapOrderItem(row: OrderItemRow): OrderItemSummary {
  return {
    id: toText(row.id),
    productId: toNullableText(row.product_id),
    productName: toText(row.product_name),
    productSlug: toNullableText(row.product_slug),
    imageUrl: toNullableText(row.image_url),
    unitPrice: toAmount(row.unit_price),
    quantity: Math.max(1, Math.floor(toAmount(row.quantity))),
    selectedSize: toNullableText(row.selected_size),
    selectedColor: toNullableText(row.selected_color),
    lineTotal: toAmount(row.line_total),
  };
}

function mapOrder(row: OrderRow, items: OrderItemSummary[]): OrderDetails {
  return {
    orderNumber: toText(row.order_number),
    createdAt: toText(row.created_at),
    orderStatus: toOrderStatus(row.order_status),
    paymentStatus: toPaymentStatus(row.payment_status),
    paymentMethod: toPaymentMethod(row.payment_method),
    customerName: toText(row.customer_name),
    customerPhone: toText(row.customer_phone),
    customerEmail: toNullableText(row.customer_email),
    addressLine1: toText(row.address_line1),
    addressLine2: toNullableText(row.address_line2),
    city: toText(row.city),
    province: toNullableText(row.province),
    postalCode: toNullableText(row.postal_code),
    country: toText(row.country) || "Pakistan",
    notes: toNullableText(row.notes),
    subtotal: toAmount(row.subtotal),
    discountAmount: toAmount(row.discount_amount),
    deliveryFee: toAmount(row.delivery_fee),
    total: toAmount(row.total),
    couponCode: toNullableText(row.coupon_code),
    items,
  };
}

async function loadOrderByNumber(
  orderNumber: string,
  token?: string,
): Promise<OrderLookupResult> {
  if (!isSupabaseServiceConfigured()) {
    return { status: "unavailable" };
  }

  try {
    const supabase = createSupabaseAdminClient();
    let query = supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, customer_email, customer_phone, address_line1, address_line2, city, province, postal_code, country, notes, payment_method, payment_status, order_status, subtotal, discount_amount, delivery_fee, total, coupon_code, created_at",
      )
      .eq("order_number", orderNumber);

    if (token) {
      query = query.eq("public_token", token);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error("[orders] Lookup failed:", error.message);
      return { status: "unavailable" };
    }

    if (!data) {
      return { status: "not_found" };
    }

    const row = data as OrderRow;
    const { data: itemData, error: itemsError } = await supabase
      .from("order_items")
      .select(
        "id, product_id, product_name, product_slug, image_url, unit_price, quantity, selected_size, selected_color, line_total",
      )
      .eq("order_id", row.id)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });

    if (itemsError) {
      console.error("[orders] Items lookup failed:", itemsError.message);
      return { status: "unavailable" };
    }

    const items = Array.isArray(itemData)
      ? (itemData as OrderItemRow[]).map(mapOrderItem)
      : [];

    return { status: "found", order: mapOrder(row, items) };
  } catch (error) {
    console.error("[orders] Unexpected lookup error:", error);
    return { status: "unavailable" };
  }
}

export async function getOrderForConfirmation(
  rawOrderNumber: string,
  rawToken: string,
): Promise<OrderLookupResult> {
  const orderNumber = normalizeOrderNumber(rawOrderNumber);
  const token = rawToken.trim().toLowerCase();

  if (!isValidOrderNumber(orderNumber) || !isUuid(token)) {
    return { status: "not_found" };
  }

  return loadOrderByNumber(orderNumber, token);
}

export async function getOrderForTracking(
  rawOrderNumber: string,
  rawContact: string,
): Promise<OrderLookupResult> {
  const orderNumber = normalizeOrderNumber(rawOrderNumber);

  if (!isValidOrderNumber(orderNumber) || !normalizeContact(rawContact)) {
    return { status: "not_found" };
  }

  const result = await loadOrderByNumber(orderNumber);

  if (result.status !== "found") {
    return result;
  }

  if (!contactMatchesOrder(result.order, rawContact)) {
    return { status: "not_found" };
  }

  return result;
}
