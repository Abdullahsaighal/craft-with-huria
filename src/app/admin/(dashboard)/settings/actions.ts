"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getAdminClient } from "@/lib/admin/client";
import { validateSettingsInput } from "@/lib/admin/validation";
import type { AdminActionState, SettingsFormInput } from "@/types/admin";

export async function updateSettingsAction(
  input: SettingsFormInput,
): Promise<AdminActionState> {
  const { values, errors } = validateSettingsInput(input);
  if (!values) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: errors,
    };
  }

  const supabase = await getAdminClient();

  try {
    const { data, error } = await supabase
      .from("store_settings")
      .update({
        delivery_fee: values.deliveryFee,
        free_delivery_threshold: values.freeDeliveryThreshold,
      })
      .eq("id", true)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[admin/settings] Update failed:", error.code, error.message);
      return {
        status: "error",
        message:
          "Could not save store settings. Check your admin permissions and try again.",
        fieldErrors: {},
      };
    }

    if (!data) {
      return {
        status: "error",
        message:
          "The store settings row is missing. Run supabase/seed.sql in Supabase, then try again.",
        fieldErrors: {},
      };
    }
  } catch (error) {
    console.error("[admin/settings] Update unexpected error:", error);
    return {
      status: "error",
      message: "Could not save store settings. Please try again.",
      fieldErrors: {},
    };
  }

  updateTag("store-settings");
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  return { status: "success", message: "Store settings saved.", fieldErrors: {} };
}
