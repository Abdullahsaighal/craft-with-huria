import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { sampleReviewsByProductId } from "@/data/sample-reviews";
import { summarizeReviews } from "@/lib/reviews/summary";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ProductReview, ReviewSummary } from "@/types/reviews";

export interface ProductReviewsData {
  reviews: ProductReview[];
  summary: ReviewSummary;
}

interface ReviewRow {
  id: string | null;
  customer_name: string | null;
  rating: number | string | null;
  comment: string | null;
  created_at: string | null;
}

function normalizeReview(row: ReviewRow): ProductReview | null {
  if (!row.id || !row.customer_name || !row.comment || !row.created_at) {
    return null;
  }

  const rating = Number(row.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return null;
  }

  return {
    id: row.id,
    customerName: row.customer_name,
    rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

async function loadApprovedReviews(productId: string): Promise<ProductReview[]> {
  if (!isSupabaseConfigured) {
    return sampleReviewsByProductId[productId] ?? [];
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("id, customer_name, rating, comment, created_at")
      .eq("product_id", productId)
      .eq("is_approved", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return ((data ?? []) as ReviewRow[]).flatMap((row) => {
      const review = normalizeReview(row);
      return review ? [review] : [];
    });
  } catch (error) {
    console.error(
      "[reviews] Could not load approved reviews for product",
      productId,
      error,
    );
    return [];
  }
}

/**
 * Approved reviews for a product (cached for hours, tagged "reviews" and
 * "reviews-<productId>" so the admin panel can refresh them after approving
 * or removing a review).
 */
export async function getProductReviews(
  productId: string,
): Promise<ProductReviewsData> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews", `reviews-${productId}`);

  const reviews = await loadApprovedReviews(productId);

  return { reviews, summary: summarizeReviews(reviews) };
}
