"use server";

import { formatPrice } from "@/lib/format";
import { notifyNewOrder } from "@/lib/notifications/order-notification";
import { isUuid } from "@/lib/orders/lookup";
import type {
  CouponApplyResult,
  PlacedOrder,
  PlaceOrderState,
} from "@/lib/checkout/types";
import type { AppliedCoupon, CouponDiscountType } from "@/lib/checkout/pricing";
import {
  parseOrderItems,
  validateCheckoutForm,
  type PaymentMethod,
} from "@/lib/checkout/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  isSupabaseConfigured,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";

const couponCodePattern = /^[A-Z0-9-]{3,40}$/;

interface CouponRow {
  code: string;
  description: string | null;
  discount_type: string;
  discount_value: number | string;
  min_order_amount: number | string;
  max_discount_amount: number | string | null;
  is_active: boolean;
  starts_at: string | null;
  expires_at: string | null;
  usage_limit: number | null;
  used_count: number | null;
}

interface PlaceOrderRpcResult {
  order_number?: unknown;
  public_token?: unknown;
  subtotal?: unknown;
  discount_amount?: unknown;
  delivery_fee?: unknown;
  total?: unknown;
}

function toAmount(value: unknown): number | null {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

export async function applyCouponAction(
  rawCode: string,
  subtotal: number,
): Promise<CouponApplyResult> {
  const code = typeof rawCode === "string" ? rawCode.trim().toUpperCase() : "";

  if (!code) {
    return { ok: false, error: "Please enter a coupon code." };
  }

  if (!couponCodePattern.test(code)) {
    return { ok: false, error: "This coupon code is not valid." };
  }

  if (typeof subtotal !== "number" || !Number.isFinite(subtotal) || subtotal <= 0) {
    return {
      ok: false,
      error: "Add items to your cart before applying a coupon.",
    };
  }

  if (!isSupabaseServiceConfigured()) {
    return {
      ok: false,
      error: "Coupons are not available right now. Please try again later.",
    };
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("coupons")
      .select(
        "code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active, starts_at, expires_at, usage_limit, used_count",
      )
      .ilike("code", code)
      .maybeSingle();

    if (error) {
      console.error("[coupon] Lookup failed:", error.message);
      return {
        ok: false,
        error: "We could not check this coupon right now. Please try again.",
      };
    }

    if (!data) {
      return { ok: false, error: "This coupon code is not valid." };
    }

    const row = data as CouponRow;

    if (!row.is_active) {
      return { ok: false, error: "This coupon code is no longer active." };
    }

    const now = Date.now();

    if (row.starts_at && now < new Date(row.starts_at).getTime()) {
      return { ok: false, error: "This coupon code is not active yet." };
    }

    if (row.expires_at && now > new Date(row.expires_at).getTime()) {
      return { ok: false, error: "This coupon code has expired." };
    }

    if (
      row.usage_limit !== null &&
      (row.used_count ?? 0) >= row.usage_limit
    ) {
      return {
        ok: false,
        error: "This coupon code has reached its usage limit.",
      };
    }

    const minOrderAmount = toAmount(row.min_order_amount) ?? 0;

    if (subtotal < minOrderAmount) {
      return {
        ok: false,
        error: `This coupon requires a minimum order of ${formatPrice(minOrderAmount)}.`,
      };
    }

    const discountValue = toAmount(row.discount_value);

    if (discountValue === null || discountValue <= 0) {
      return { ok: false, error: "This coupon code is not valid." };
    }

    const discountType: CouponDiscountType =
      row.discount_type === "fixed" ? "fixed" : "percentage";
    const maxDiscountAmount =
      row.max_discount_amount === null
        ? null
        : toAmount(row.max_discount_amount);

    const coupon: AppliedCoupon = {
      code: row.code,
      description: row.description ?? "",
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
    };

    return { ok: true, coupon };
  } catch (error) {
    console.error("[coupon] Unexpected error:", error);
    return {
      ok: false,
      error: "We could not check this coupon right now. Please try again.",
    };
  }
}

export async function placeOrderAction(
  _previousState: PlaceOrderState,
  formData: FormData,
): Promise<PlaceOrderState> {
  const { values, errors } = validateCheckoutForm({
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    customerEmail: formData.get("customerEmail"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2"),
    city: formData.get("city"),
    province: formData.get("province"),
    postalCode: formData.get("postalCode"),
    notes: formData.get("notes"),
    paymentMethod: formData.get("paymentMethod"),
  });

  if (Object.keys(errors).length > 0) {
    return {
      error: "Please fix the highlighted fields and try again.",
      fieldErrors: errors,
      success: null,
    };
  }

  if (!isSupabaseConfigured) {
    return {
      error:
        "Online ordering is not available right now. Please order on WhatsApp and we will help you place it.",
      fieldErrors: {},
      success: null,
    };
  }

  const rawItems = formData.get("items");
  let parsedItems: unknown = [];

  if (typeof rawItems === "string" && rawItems.trim()) {
    try {
      parsedItems = JSON.parse(rawItems);
    } catch {
      return {
        error:
          "We could not read your cart. Please refresh the page and try again.",
        fieldErrors: {},
        success: null,
      };
    }
  }

  const { items, error: itemsError } = parseOrderItems(parsedItems);

  if (!items) {
    return {
      error:
        itemsError ??
        "Your cart contains an invalid item. Please review your cart and try again.",
      fieldErrors: {},
      success: null,
    };
  }

  if (!values.paymentMethod) {
    return {
      error: "Please choose a payment method.",
      fieldErrors: { paymentMethod: "Please choose a payment method." },
      success: null,
    };
  }

  const paymentMethod: PaymentMethod = values.paymentMethod;
  const rawCoupon =
    typeof formData.get("couponCode") === "string"
      ? String(formData.get("couponCode")).trim().toUpperCase()
      : "";

  let couponCode: string | null = null;

  if (rawCoupon) {
    if (!couponCodePattern.test(rawCoupon)) {
      return {
        error:
          "This coupon code is not valid. Please remove it and try again.",
        fieldErrors: {},
        success: null,
      };
    }
    couponCode = rawCoupon;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase.rpc("place_order", {
      p_customer_name: values.customerName,
      p_customer_phone: values.customerPhone,
      p_customer_email: values.customerEmail || null,
      p_address_line1: values.addressLine1,
      p_address_line2: values.addressLine2 || null,
      p_city: values.city,
      p_province: values.province || null,
      p_postal_code: values.postalCode || null,
      p_notes: values.notes || null,
      p_payment_method: paymentMethod,
      p_coupon_code: couponCode,
      p_items: items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
    });

    if (error) {
      console.error("[checkout] place_order failed:", error.code, error.message);

      if (error.code === "P0001" && error.message) {
        return {
          error: error.message,
          fieldErrors: {},
          success: null,
        };
      }

      return {
        error:
          "We could not place your order right now. Please try again or order on WhatsApp.",
        fieldErrors: {},
        success: null,
      };
    }

    const result = (data ?? {}) as PlaceOrderRpcResult;
    const orderNumber =
      typeof result.order_number === "string" ? result.order_number : "";
    const confirmationToken =
      typeof result.public_token === "string" &&
      isUuid(result.public_token)
        ? result.public_token.toLowerCase()
        : null;
    const subtotal = toAmount(result.subtotal);
    const discountAmount = toAmount(result.discount_amount ?? 0);
    const deliveryFee = toAmount(result.delivery_fee);
    const total = toAmount(result.total);

    if (
      !orderNumber ||
      subtotal === null ||
      discountAmount === null ||
      deliveryFee === null ||
      total === null
    ) {
      console.error("[checkout] place_order returned an unexpected response.");
      return {
        error:
          "Your order may not have been saved. Please contact us on WhatsApp before trying again.",
        fieldErrors: {},
        success: null,
      };
    }

    const success: PlacedOrder = {
      orderNumber,
      confirmationToken,
      subtotal,
      discountAmount,
      deliveryFee,
      total,
      paymentMethod,
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      customerEmail: values.customerEmail,
      couponCode,
      addressLine1: values.addressLine1,
      addressLine2: values.addressLine2,
      city: values.city,
      province: values.province,
      postalCode: values.postalCode,
      notes: values.notes,
    };

    await notifyNewOrder(success, items);

    return { error: null, fieldErrors: {}, success };
  } catch (error) {
    console.error("[checkout] place_order unexpected error:", error);
    return {
      error:
        "We could not place your order right now. Please try again or order on WhatsApp.",
      fieldErrors: {},
      success: null,
    };
  }
}
