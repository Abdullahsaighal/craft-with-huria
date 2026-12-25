"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminClient } from "@/lib/admin/client";
import { isUuid } from "@/lib/orders/lookup";

function reviewsHref(filter: string, notice: string): string {
  const params = new URLSearchParams();
  if (filter === "pending" || filter === "approved") {
    params.set("status", filter);
  }
  params.set("notice", notice);
  return `/admin/reviews?${params.toString()}`;
}

function revalidateReviewPaths(productId: string) {
  updateTag("reviews");
  updateTag(`reviews-${productId}`);
  revalidatePath("/admin/reviews");
  revalidatePath("/admin");
}

export async function approveReviewAction(
  reviewId: string,
  filter = "all",
): Promise<never> {
  if (!isUuid(reviewId)) {
    redirect("/admin/reviews");
  }

  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("reviews")
    .update({ is_approved: true, approved_at: new Date().toISOString() })
    .eq("id", reviewId)
    .select("product_id")
    .maybeSingle();

  if (error) {
    console.error("[admin/reviews] Approve failed:", error.code, error.message);
    throw new Error("Could not approve the review.");
  }

  if (!data) {
    throw new Error("Review not found or your account cannot approve it.");
  }

  revalidateReviewPaths((data as { product_id: string }).product_id);
  redirect(reviewsHref(filter, "approved"));
}

export async function unapproveReviewAction(
  reviewId: string,
  filter = "all",
): Promise<never> {
  if (!isUuid(reviewId)) {
    redirect("/admin/reviews");
  }

  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("reviews")
    .update({ is_approved: false, approved_at: null })
    .eq("id", reviewId)
    .select("product_id")
    .maybeSingle();

  if (error) {
    console.error("[admin/reviews] Unapprove failed:", error.code, error.message);
    throw new Error("Could not update the review.");
  }

  if (!data) {
    throw new Error("Review not found or your account cannot edit it.");
  }

  revalidateReviewPaths((data as { product_id: string }).product_id);
  redirect(reviewsHref(filter, "unapproved"));
}

export async function deleteReviewAction(
  reviewId: string,
  filter = "all",
): Promise<never> {
  if (!isUuid(reviewId)) {
    redirect("/admin/reviews");
  }

  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId)
    .select("product_id")
    .maybeSingle();

  if (error) {
    console.error("[admin/reviews] Delete failed:", error.code, error.message);
    throw new Error("Could not delete the review.");
  }

  if (data) {
    revalidateReviewPaths((data as { product_id: string }).product_id);
  } else {
    revalidatePath("/admin/reviews");
    revalidatePath("/admin");
  }

  redirect(reviewsHref(filter, "deleted"));
}
