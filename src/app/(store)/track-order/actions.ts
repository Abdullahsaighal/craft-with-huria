"use server";

import { getOrderForTracking } from "@/lib/orders/get-order";
import {
  isValidOrderNumber,
  normalizeContact,
  normalizeOrderNumber,
} from "@/lib/orders/lookup";
import type {
  TrackOrderFieldErrors,
  TrackOrderState,
} from "@/types/orders";

function fieldText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function trackOrderAction(
  formData: FormData,
): Promise<TrackOrderState> {
  const orderNumber = normalizeOrderNumber(
    fieldText(formData, "orderNumber"),
  );
  const contact = fieldText(formData, "contact").trim();
  const fieldErrors: TrackOrderFieldErrors = {};

  if (!orderNumber) {
    fieldErrors.orderNumber = "Please enter your order number.";
  } else if (!isValidOrderNumber(orderNumber)) {
    fieldErrors.orderNumber =
      "Please enter a valid order number (for example, NV-261223-A1B2C3).";
  }

  if (!contact) {
    fieldErrors.contact =
      "Please enter the phone number or email used for this order.";
  } else if (!normalizeContact(contact)) {
    fieldErrors.contact = contact.includes("@")
      ? "Please enter a valid email address."
      : "Please enter a valid phone number (10 to 15 digits).";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "idle",
      error: "Please fix the highlighted fields and try again.",
      fieldErrors,
      order: null,
    };
  }

  try {
    const result = await getOrderForTracking(orderNumber, contact);

    if (result.status === "found") {
      return {
        status: "found",
        error: null,
        fieldErrors: {},
        order: result.order,
      };
    }

    if (result.status === "not_found") {
      return {
        status: "not_found",
        error:
          "We couldn't find an order with those details. Please check your order number and phone number or email, then try again.",
        fieldErrors: {},
        order: null,
      };
    }

    return {
      status: "unavailable",
      error:
        "Order tracking is not available right now. Please try again later or contact us on WhatsApp.",
      fieldErrors: {},
      order: null,
    };
  } catch (error) {
    console.error("[tracking] Unexpected error:", error);
    return {
      status: "unavailable",
      error:
        "We could not check your order right now. Please try again or contact us on WhatsApp.",
      fieldErrors: {},
      order: null,
    };
  }
}
