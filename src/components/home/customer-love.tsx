import { BadgeCheck } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { StarRating } from "@/components/reviews/star-rating";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ProductReview, ReviewSummary } from "@/types/reviews";

interface CustomerLoveProps {
  reviews: ProductReview[];
  summary: ReviewSummary;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function CustomerLove({ reviews, summary }: CustomerLoveProps) {
  if (reviews.length === 0) return null;

  return (
    <section
      id="reviews"
      className="relative scroll-mt-24 overflow-hidden bg-sand/70 py-16 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-8 h-72 w-72 animate-blob rounded-full bg-brand-soft/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 animate-blob-slow rounded-full bg-accent-soft/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots opacity-20 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />

      <div className="container-page relative">
        <Reveal>
          <SectionHeading
            eyebrow="Customer love"
            title="Kind words from our customers"
            description="Real notes from gifters who trusted us with their special moments."
          />
        </Reveal>

        {summary.count > 0 && summary.average !== null ? (
          <Reveal delay={0.05}>
            <div className="mt-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-line/80 bg-white/85 px-4 py-2 text-xs font-medium text-ink-soft shadow-sm backdrop-blur">
              <StarRating
                rating={summary.average}
                size="sm"
                label={`Average rating ${summary.average} out of 5 from ${summary.count} reviews`}
              />
              <span className="font-semibold text-ink">
                {summary.average.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                from {summary.count} recent{" "}
                {summary.count === 1 ? "review" : "reviews"}
              </span>
            </div>
          </Reveal>
        ) : null}
      </div>

      <Reveal delay={0.1} className="relative mt-9">
        <div className="marquee-mask overflow-hidden py-2">
          <div
            role="region"
            aria-label="Customer reviews"
            className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none"
          >
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
                className="flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5"
              >
                {reviews.map((review) => (
                  <li
                    key={`${review.id}-${copy}`}
                    className="w-[19rem] shrink-0 sm:w-[22rem]"
                  >
                    <figure className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line/80 bg-white/90 p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-soft sm:p-6">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-1 -top-3 select-none font-display text-7xl leading-none text-accent/15 transition-colors duration-300 group-hover:text-accent/25"
                      >
                        &ldquo;
                      </span>
                      <StarRating
                        rating={review.rating}
                        size="sm"
                        label={`${review.rating} out of 5 stars`}
                      />
                      <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink/85 text-pretty">
                        &ldquo;{review.comment}&rdquo;
                      </blockquote>
                      <figcaption className="mt-5 flex items-center gap-3 border-t border-line/70 pt-4">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-light text-[11px] font-semibold uppercase tracking-wide text-white"
                        >
                          {getInitials(review.customerName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {review.customerName}
                          </span>
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">
                            <BadgeCheck
                              aria-hidden="true"
                              className="h-3.5 w-3.5 text-accent"
                            />
                            Verified buyer
                          </span>
                        </span>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
