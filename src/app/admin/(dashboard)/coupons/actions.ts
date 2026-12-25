"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminClient } from "@/lib/admin/client";
import { validateCouponInput } from "@/lib/admin/validation";
import { isUuid } from "@/lib/orders/lookup";
import type { AdminActionState, CouponFormInput } from "@/types/admin";

function errorState(
  message: string,
  fieldErrors: Record<string, string> = {},
): AdminActionState {
  return { status: "error", message, fieldErrors };
}

function successState(message: string): AdminActionState {
  return { status: "success", message, fieldErrors: {} };
}

function revalidateCouponPaths(couponId?: string) {
  revalidatePath("/admin/coupons");
  revalidatePath("/admin");
  if (couponId) revalidatePath(`/admin/coupons/${couponId}`);
}

export async function createCouponAction(
  input: CouponFormInput,
): Promise<AdminActionState> {
  const supabase = await getAdminClient();
  const { values, errors } = validateCouponInput(input);

  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  let couponId: string | null = null;

  try {
    const { data, error } = await supabase
      .from("coupons")
      .insert({
        code: values.code,
        description: values.description,
        discount_type: values.discountType,
        discount_value: values.discountValue,
        min_order_amount: values.minOrderAmount,
        max_discount_amount: values.maxDiscountAmount,
        usage_limit: values.usageLimit,
        starts_at: values.startsAt,
        expires_at: values.expiresAt,
        is_active: values.isActive,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[admin/coupons] Create failed:", error.code, error.message);
      if (error.code === "23505") {
        return errorState("That coupon code already exists.", {
          code: "This code is already in use. Choose a different one.",
        });
      }
      return errorState("Could not create the coupon. Please try again.");
    }

    couponId = (data as { id: string }).id;
  } catch (error) {
    console.error("[admin/coupons] Create unexpected error:", error);
    return errorState("Could not create the coupon. Please try again.");
  }

  revalidatePath("/admin/coupons");
  revalidatePath("/admin");
  redirect(`/admin/coupons/${couponId}?created=1`);
}

export async function updateCouponAction(
  couponId: string,
  input: CouponFormInput,
): Promise<AdminActionState> {
  if (!isUuid(couponId)) {
    return errorState("Coupon not found.");
  }

  const supabase = await getAdminClient();
  const { values, errors } = validateCouponInput(input);

  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  try {
    const { data, error } = await supabase
      .from("coupons")
      .update({
        code: values.code,
        description: values.description,
        discount_type: values.discountType,
        discount_value: values.discountValue,
        min_order_amount: values.minOrderAmount,
        max_discount_amount: values.maxDiscountAmount,
        usage_limit: values.usageLimit,
        starts_at: values.startsAt,
        expires_at: values.expiresAt,
        is_active: values.isActive,
      })
      .eq("id", couponId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[admin/coupons] Update failed:", error.code, error.message);
      if (error.code === "23505") {
        return errorState("That coupon code already exists.", {
          code: "This code is already in use. Choose a different one.",
        });
      }
      return errorState(
        "Could not save the coupon. Check your admin permissions and try again.",
      );
    }

    if (!data) {
      return errorState(
        "Coupon not found or your account cannot edit coupons.",
      );
    }
  } catch (error) {
    console.error("[admin/coupons] Update unexpected error:", error);
    return errorState("Could not save the coupon. Please try again.");
  }

  revalidateCouponPaths(couponId);
  return successState("Coupon saved.");
}

export async function deleteCouponAction(couponId: string): Promise<never> {
  if (!isUuid(couponId)) {
    redirect("/admin/coupons");
  }

  const supabase = await getAdminClient();
  const { error } = await supabase.from("coupons").delete().eq("id", couponId);

  if (error) {
    console.error("[admin/coupons] Delete failed:", error.code, error.message);
    throw new Error("Could not delete the coupon.");
  }

  revalidatePath("/admin/coupons");
  revalidatePath("/admin");
  redirect("/admin/coupons?deleted=1");
}
