import type {
  ProductReview,
  ReviewDistributionBucket,
  ReviewSummary,
} from "@/types/reviews";

const starRatings = [5, 4, 3, 2, 1] as const;

export function summarizeReviews(
  reviews: Pick<ProductReview, "rating">[],
): ReviewSummary {
  const counts = new Map<number, number>(
    starRatings.map((rating) => [rating, 0]),
  );
  let total = 0;
  let sum = 0;

  for (const review of reviews) {
    const rating = Math.round(Number(review.rating));
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) continue;
    counts.set(rating, (counts.get(rating) ?? 0) + 1);
    total += 1;
    sum += rating;
  }

  const distribution: ReviewDistributionBucket[] = starRatings.map((rating) => {
    const count = counts.get(rating) ?? 0;
    return {
      rating,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });

  return {
    count: total,
    average: total > 0 ? Math.round((sum / total) * 10) / 10 : null,
    distribution,
  };
}
