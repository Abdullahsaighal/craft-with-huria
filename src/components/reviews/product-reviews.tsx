import { Star } from "lucide-react";
import { ReviewForm } from "@/components/reviews/review-form";
import { StarRating } from "@/components/reviews/star-rating";
import type { Product } from "@/types/catalog";
import type { ProductReview, ReviewSummary } from "@/types/reviews";

interface ProductReviewsProps {
  product: Product;
  reviews: ProductReview[];
  summary: ReviewSummary;
  reviewsEnabled: boolean;
}

function formatReviewDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ProductReviews({
  product,
  reviews,
  summary,
  reviewsEnabled,
}: ProductReviewsProps) {
  const hasReviews = summary.count > 0 && summary.average !== null;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="mt-16 scroll-mt-28 border-t border-line pt-10 sm:mt-20"
    >
      <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Customer reviews
          </p>
          <h2
            id="reviews-heading"
            className="mt-2 font-display text-2xl leading-tight text-ink sm:text-3xl"
          >
            What customers say
          </h2>

          <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
            {hasReviews && summary.average !== null ? (
              <>
                <div className="flex items-end gap-3">
                  <p className="font-display text-5xl leading-none text-ink">
                    {summary.average.toFixed(1)}
                  </p>
                  <div className="pb-0.5">
                    <StarRating
                      rating={summary.average}
                      size="md"
                      label={`Average rating ${summary.average} out of 5 from ${summary.count} reviews`}
                    />
                    <p className="mt-1 text-xs text-ink-soft">
                      Based on {summary.count}{" "}
                      {summary.count === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-2" aria-label="Rating breakdown">
                  {summary.distribution.map((bucket) => (
                    <li
                      key={bucket.rating}
                      className="flex items-center gap-2.5 text-xs text-ink-soft"
                    >
                      <span className="w-10 shrink-0 font-medium text-ink">
                        {bucket.rating} star
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-2 flex-1 overflow-hidden rounded-full bg-sand-dark/70"
                      >
                        <span
                          className="block h-full rounded-full bg-accent-dark"
                          style={{ width: `${bucket.percent}%` }}
                        />
                      </span>
                      <span className="w-7 shrink-0 text-right tabular-nums">
                        {bucket.count}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="flex flex-col items-start">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
                  <Star aria-hidden="true" className="h-5 w-5" />
                </span>
                <p className="mt-3 font-display text-xl text-ink">
                  No reviews yet
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Be the first to share how you are enjoying the{" "}
                  {product.name}.
                </p>
              </div>
            )}

            <a
              href="#write-review"
              className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full border border-brand/20 px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
            >
              Write a review
            </a>
          </div>
        </div>

        <div className="min-w-0">
          {reviews.length > 0 ? (
            <ul className="space-y-4">
              {reviews.map((review) => {
                const date = formatReviewDate(review.createdAt);
                return (
                  <li key={review.id}>
                    <article className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                      <header className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {review.customerName}
                          </p>
                          <StarRating
                            rating={review.rating}
                            className="mt-1"
                            label={`Rated ${review.rating} out of 5 stars`}
                          />
                        </div>
                        {date ? (
                          <time
                            dateTime={review.createdAt}
                            className="text-xs text-ink-soft"
                          >
                            {date}
                          </time>
                        ) : null}
                      </header>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                        {review.comment}
                      </p>
                    </article>
                  </li>
                );
              })}
            </ul>
          ) : null}

          <ReviewForm
            productId={product.id}
            productName={product.name}
            reviewsEnabled={reviewsEnabled}
          />
        </div>
      </div>
    </section>
  );
}
