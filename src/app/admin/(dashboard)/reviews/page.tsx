import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  Check,
  CheckCircle2,
  ExternalLink,
  MessageSquareText,
  Trash2,
  X,
} from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  adminCardClass,
  adminSmallButton,
  adminSmallDangerButton,
  adminSmallPrimaryButton,
} from "@/components/admin/form-styles";
import { AdminBadge } from "@/components/admin/status-badge";
import { StarRating } from "@/components/reviews/star-rating";
import { getReviewCounts, listReviews } from "@/lib/admin/data";
import { formatAdminDateTime } from "@/lib/admin/format";
import { parseReviewFilter } from "@/lib/admin/validation";
import {
  approveReviewAction,
  deleteReviewAction,
  unapproveReviewAction,
} from "@/app/admin/(dashboard)/reviews/actions";
import type { AdminReview, ReviewFilter } from "@/types/admin";

export const metadata: Metadata = {
  title: "Reviews",
};

const filterTabs: { value: ReviewFilter; label: string; countKey: ReviewFilter }[] = [
  { value: "all", label: "All", countKey: "all" },
  { value: "pending", label: "Pending", countKey: "pending" },
  { value: "approved", label: "Approved", countKey: "approved" },
];

const noticeMessages: Record<string, string> = {
  approved: "Review approved and published to the product page.",
  unapproved: "Review moved back to pending and hidden from the store.",
  deleted: "Review deleted.",
};

export default function AdminReviewsPage({
  searchParams,
}: PageProps<"/admin/reviews">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <ReviewsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ReviewsContent({
  searchParams,
}: Pick<PageProps<"/admin/reviews">, "searchParams">) {
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const filter = parseReviewFilter(rawStatus);
  const rawNotice = Array.isArray(params.notice) ? params.notice[0] : params.notice;
  const notice = typeof rawNotice === "string" ? noticeMessages[rawNotice] : undefined;

  const [counts, reviews] = await Promise.all([
    getReviewCounts(),
    listReviews(filter),
  ]);

  const countByFilter: Record<ReviewFilter, number> = {
    all: counts.all,
    pending: counts.pending,
    approved: counts.approved,
  };

  return (
    <div>
      <AdminPageHeading
        title="Reviews"
        description="Approve customer reviews before they appear on product pages. Pending reviews are hidden from the store."
      />

      {notice ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="navigation"
        aria-label="Filter reviews"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.value;
          return (
            <Link
              key={tab.value}
              href={
                tab.value === "all"
                  ? "/admin/reviews"
                  : `/admin/reviews?status=${tab.value}`
              }
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-ink hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                  active ? "bg-white/20 text-white" : "bg-sand text-ink-soft"
                }`}
              >
                {countByFilter[tab.countKey]}
              </span>
            </Link>
          );
        })}
      </div>

      {reviews.length === 0 ? (
        <div className={`${adminCardClass} mt-4 px-5 py-12 text-center`}>
          <MessageSquareText
            aria-hidden="true"
            className="mx-auto h-9 w-9 text-ink-soft/50"
          />
          <h2 className="mt-3 text-base font-semibold text-ink">
            {filter === "pending"
              ? "No reviews waiting for approval"
              : filter === "approved"
                ? "No approved reviews yet"
                : "No reviews yet"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            {filter === "pending"
              ? "New customer reviews will appear here for you to approve or remove."
              : filter === "approved"
                ? "Approve pending reviews to publish them on product pages."
                : "Customer reviews submitted on product pages will appear here."}
          </p>
          {filter !== "all" ? (
            <Link href="/admin/reviews" className={`${adminSmallButton} mt-5 h-10 px-4`}>
              View all reviews
            </Link>
          ) : null}
        </div>
      ) : (
        <>
          <p className="mt-5 text-sm text-ink-soft">
            Showing <span className="font-semibold text-ink">{reviews.length}</span>{" "}
            {reviews.length === 1 ? "review" : "reviews"}
            {filter === "pending"
              ? " waiting for approval"
              : filter === "approved"
                ? " published in the store"
                : " · pending reviews are listed first"}
            .
          </p>

          <ul className="mt-3 space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} filter={filter} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ReviewCard({
  review,
  filter,
}: {
  review: AdminReview;
  filter: ReviewFilter;
}) {
  return (
    <li className={`${adminCardClass} p-4 sm:p-5`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StarRating rating={review.rating} size="md" />
            <span className="text-xs font-semibold text-ink-soft">
              {review.rating} / 5
            </span>
            <AdminBadge tone={review.isApproved ? "success" : "warning"}>
              {review.isApproved ? "Published" : "Pending approval"}
            </AdminBadge>
          </div>
          <p className="mt-2 text-sm font-semibold text-ink">
            {review.customerName}
          </p>
          <p className="mt-0.5 break-all text-xs text-ink-soft">
            {review.customerEmail ?? "No email provided"} ·{" "}
            {formatAdminDateTime(review.createdAt)}
            {review.isApproved && review.approvedAt
              ? ` · approved ${formatAdminDateTime(review.approvedAt)}`
              : ""}
          </p>
        </div>

        <div className="shrink-0">
          {review.productSlug ? (
            <Link
              href={`/product/${review.productSlug}#reviews`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-brand-soft hover:text-brand"
            >
              {review.productName}
              <ExternalLink aria-hidden="true" className="h-3 w-3" />
            </Link>
          ) : (
            <span className="inline-flex rounded-full bg-sand px-3 py-1.5 text-xs font-medium text-ink-soft">
              {review.productName}
            </span>
          )}
        </div>
      </div>

      <blockquote className="mt-4 whitespace-pre-wrap rounded-xl bg-sand-light/70 px-4 py-3 text-sm leading-relaxed text-ink">
        {review.comment}
      </blockquote>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {review.isApproved ? (
          <form action={unapproveReviewAction.bind(null, review.id, filter)}>
            <SubmitButton
              pendingLabel="Updating…"
              className={adminSmallButton}
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
              Unapprove
            </SubmitButton>
          </form>
        ) : (
          <form action={approveReviewAction.bind(null, review.id, filter)}>
            <SubmitButton
              pendingLabel="Approving…"
              className={adminSmallPrimaryButton}
            >
              <Check aria-hidden="true" className="h-3.5 w-3.5" />
              Approve &amp; publish
            </SubmitButton>
          </form>
        )}

        <form action={deleteReviewAction.bind(null, review.id, filter)}>
          <ConfirmSubmitButton
            message={`Delete the review by ${review.customerName}? This cannot be undone.`}
            className={adminSmallDangerButton}
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
            Delete
          </ConfirmSubmitButton>
        </form>
      </div>
    </li>
  );
}
