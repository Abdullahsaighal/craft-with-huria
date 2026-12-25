"use server";

import { getCatalog } from "@/lib/catalog/get-catalog";
import { validateReviewForm } from "@/lib/reviews/validation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ReviewSubmitState } from "@/types/reviews";

const successMessage =
  "Thank you! Your review has been submitted and will appear once it is approved.";

const unavailableMessage =
  "Reviews are not open right now. Please share your feedback with us on WhatsApp instead.";

export async function submitReviewAction(
  _previousState: ReviewSubmitState,
  formData: FormData,
): Promise<ReviewSubmitState> {
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { status: "success", message: successMessage, fieldErrors: {} };
  }

  const { values, errors, isValid } = validateReviewForm({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!isValid) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: errors,
    };
  }

  if (!isSupabaseConfigured) {
    return {
      status: "error",
      message: unavailableMessage,
      fieldErrors: {},
    };
  }

  const productId =
    typeof formData.get("productId") === "string"
      ? formData.get("productId")?.toString().trim()
      : "";

  try {
    const { products } = await getCatalog();
    const product = products.find((item) => item.id === productId);

    if (!product) {
      return {
        status: "error",
        message:
          "This product is no longer available, so a review cannot be added.",
        fieldErrors: {},
      };
    }

    const supabase = createSupabasePublicClient();
    const { error } = await supabase.from("reviews").insert({
      product_id: product.id,
      customer_name: values.customerName,
      customer_email: values.customerEmail || null,
      rating: values.rating,
      comment: values.comment,
    });

    if (error) {
      console.error("[reviews] Could not save review:", error.code, error.message);
      return {
        status: "error",
        message:
          "We could not save your review right now. Please try again in a moment.",
        fieldErrors: {},
      };
    }

    return { status: "success", message: successMessage, fieldErrors: {} };
  } catch (error) {
    console.error("[reviews] Unexpected error while saving review:", error);
    return {
      status: "error",
      message:
        "We could not save your review right now. Please try again in a moment.",
      fieldErrors: {},
    };
  }
}
