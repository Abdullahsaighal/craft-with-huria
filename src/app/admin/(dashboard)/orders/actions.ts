"use server";

import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/admin/client";
import { validateOrderUpdate } from "@/lib/admin/validation";
import { isUuid } from "@/lib/orders/lookup";
import type { AdminActionState, OrderUpdateInput } from "@/types/admin";

function errorState(
  message: string,
  fieldErrors: Record<string, string> = {},
): AdminActionState {
  return { status: "error", message, fieldErrors };
}

export async function updateOrderStatusAction(
  orderId: string,
  input: OrderUpdateInput,
): Promise<AdminActionState> {
  if (!isUuid(orderId)) {
    return errorState("Order not found.");
  }

  const { values, errors } = validateOrderUpdate(input);
  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  const supabase = await getAdminClient();

  try {
    const { data, error } = await supabase
      .from("orders")
      .update({
        order_status: values.orderStatus,
        payment_status: values.paymentStatus,
      })
      .eq("id", orderId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[admin/orders] Update failed:", error.code, error.message);
      return errorState(
        "Could not update the order. Check your admin permissions and try again.",
      );
    }

    if (!data) {
      return errorState(
        "Order not found or your account cannot update orders.",
      );
    }
  } catch (error) {
    console.error("[admin/orders] Update unexpected error:", error);
    return errorState("Could not update the order. Please try again.");
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return { status: "success", message: "Order updated.", fieldErrors: {} };
}
