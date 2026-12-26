import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { sampleReviewsByProductId } from "@/data/sample-reviews";
import { summarizeReviews } from "@/lib/reviews/summary";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ProductReview, ReviewSummary } from "@/types/reviews";

export interface StorefrontReviewsData {
  reviews: ProductReview[];
  summary: ReviewSummary;
}

interface StorefrontReviewRow {
  id: string | null;
  customer_name: string | null;
  rating: number | string | null;
  comment: string | null;
  created_at: string | null;
}

function normalizeReview(row: StorefrontReviewRow): ProductReview | null {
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

async function loadRecentApprovedReviews(
  limit: number,
): Promise<ProductReview[]> {
  if (!isSupabaseConfigured) {
    return Object.values(sampleReviewsByProductId)
      .flat()
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, limit);
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("id, customer_name, rating, comment, created_at")
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;

    return ((data ?? []) as StorefrontReviewRow[]).flatMap((row) => {
      const review = normalizeReview(row);
      return review ? [review] : [];
    });
  } catch (error) {
    console.error("[reviews] Could not load recent approved reviews", error);
    return [];
  }
}

/**
 * Recent approved reviews across the catalog for the storefront reviews
 * marquee (cached for hours, tagged "reviews" so admin approvals refresh it).
 */
export async function getStorefrontReviews(
  limit = 6,
): Promise<StorefrontReviewsData> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");

  const reviews = await loadRecentApprovedReviews(limit);

  return { reviews, summary: summarizeReviews(reviews) };
}
