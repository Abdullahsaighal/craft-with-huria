import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Pencil, Plus, Tag, Ticket, Trash2 } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import {
  adminCardClass,
  adminPrimaryButton,
  adminSecondaryButton,
  adminSmallButton,
  adminSmallDangerButton,
} from "@/components/admin/form-styles";
import { AdminBadge, type BadgeTone } from "@/components/admin/status-badge";
import { listCoupons } from "@/lib/admin/data";
import {
  couponStatusLabels,
  formatAdminDateTime,
  getCouponStatus,
  type CouponStatus,
} from "@/lib/admin/format";
import { formatPrice } from "@/lib/format";
import { deleteCouponAction } from "@/app/admin/(dashboard)/coupons/actions";
import type { AdminCoupon } from "@/types/admin";

export const metadata: Metadata = {
  title: "Coupons",
};

const statusTones: Record<CouponStatus, BadgeTone> = {
  active: "success",
  inactive: "neutral",
  scheduled: "brand",
  expired: "danger",
  exhausted: "warning",
};

function discountSummary(coupon: AdminCoupon): string {
  const base =
    coupon.discountType === "percentage"
      ? `${coupon.discountValue}% off`
      : `${formatPrice(coupon.discountValue)} off`;
  if (
    coupon.discountType === "percentage" &&
    coupon.maxDiscountAmount !== null
  ) {
    return `${base} (max ${formatPrice(coupon.maxDiscountAmount)})`;
  }
  return base;
}

export default function AdminCouponsPage({
  searchParams,
}: PageProps<"/admin/coupons">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <CouponsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CouponsContent({
  searchParams,
}: Pick<PageProps<"/admin/coupons">, "searchParams">) {
  const params = await searchParams;
  const deleted = params.deleted === "1";
  const coupons = await listCoupons();

  return (
    <div>
      <AdminPageHeading
        title="Coupons"
        description="Create discount codes for sales, seasonal offers and loyal customers."
        actions={
          <Link href="/admin/coupons/new" className={adminPrimaryButton}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add coupon
          </Link>
        }
      />

      {deleted ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Coupon deleted.</span>
        </div>
      ) : null}

      {coupons.length === 0 ? (
        <div className={`${adminCardClass} mt-8 px-5 py-12 text-center`}>
          <Ticket aria-hidden="true" className="mx-auto h-9 w-9 text-ink-soft/50" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            No coupons yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            Create your first discount code. You can choose a percentage or
            fixed amount, set a minimum order and limit how many times it can
            be used.
          </p>
          <Link href="/admin/coupons/new" className={`${adminPrimaryButton} mt-5`}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add your first coupon
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink-soft">
            <span className="font-semibold text-ink">{coupons.length}</span>{" "}
            {coupons.length === 1 ? "coupon" : "coupons"} ·{" "}
            {
              coupons.filter((coupon) => getCouponStatus(coupon) === "active")
                .length
            }{" "}
            active right now
          </p>

          <ul className="mt-3 hidden space-y-3 lg:block">
            {coupons.map((coupon) => (
              <CouponRow key={coupon.id} coupon={coupon} />
            ))}
          </ul>

          <ul className="mt-3 space-y-3 lg:hidden">
            {coupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} />
            ))}
          </ul>
        </>
      )}

      <p className="mt-5 flex items-center gap-1.5 text-xs text-ink-soft">
        <Tag aria-hidden="true" className="h-3.5 w-3.5" />
        Coupon codes are validated live at checkout — changes take effect
        immediately.
      </p>
    </div>
  );
}

function CouponSummary({ coupon }: { coupon: AdminCoupon }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-sand px-2.5 py-1 font-mono text-sm font-semibold tracking-wide text-ink">
          {coupon.code}
        </span>
        <AdminBadge tone={statusTones[getCouponStatus(coupon)]}>
          {couponStatusLabels[getCouponStatus(coupon)]}
        </AdminBadge>
      </div>
      <p className="mt-2 text-sm font-medium text-ink">
        {discountSummary(coupon)}
      </p>
      {coupon.description ? (
        <p className="mt-0.5 line-clamp-1 text-xs text-ink-soft">
          {coupon.description}
        </p>
      ) : null}
    </>
  );
}

function CouponMeta({ coupon }: { coupon: AdminCoupon }) {
  return (
    <dl className="space-y-1.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <dt className="text-ink-soft">Min order</dt>
        <dd className="font-medium text-ink">
          {coupon.minOrderAmount > 0
            ? formatPrice(coupon.minOrderAmount)
            : "None"}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-2">
        <dt className="text-ink-soft">Used</dt>
        <dd className="font-medium text-ink">
          {coupon.usedCount}
          {coupon.usageLimit !== null ? ` / ${coupon.usageLimit}` : " / ∞"}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-2">
        <dt className="text-ink-soft">Expires</dt>
        <dd className="font-medium text-ink">
          {coupon.expiresAt ? formatAdminDateTime(coupon.expiresAt) : "Never"}
        </dd>
      </div>
      {coupon.startsAt ? (
        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-soft">Starts</dt>
          <dd className="font-medium text-ink">
            {formatAdminDateTime(coupon.startsAt)}
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

function CouponRow({ coupon }: { coupon: AdminCoupon }) {
  return (
    <li className={`${adminCardClass} p-4 sm:p-5`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <CouponSummary coupon={coupon} />
        </div>
        <div className="w-full shrink-0 md:w-64">
          <CouponMeta coupon={coupon} />
        </div>
        <div className="flex shrink-0 items-center gap-2 md:flex-col md:items-stretch xl:flex-row">
          <Link
            href={`/admin/coupons/${coupon.id}`}
            className={`${adminSmallButton} h-10 flex-1 xl:flex-none`}
            aria-label={`Edit coupon ${coupon.code}`}
          >
            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
            Edit
          </Link>
          <form action={deleteCouponAction.bind(null, coupon.id)} className="flex-1 xl:flex-none">
            <ConfirmSubmitButton
              message={`Delete coupon "${coupon.code}"? Customers will no longer be able to use it.`}
              className={`${adminSmallDangerButton} h-10 w-full`}
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              Delete
            </ConfirmSubmitButton>
          </form>
        </div>
      </div>
    </li>
  );
}

function CouponCard({ coupon }: { coupon: AdminCoupon }) {
  return (
    <li className={`${adminCardClass} p-4`}>
      <CouponSummary coupon={coupon} />
      <div className="mt-3 border-t border-line/70 pt-3">
        <CouponMeta coupon={coupon} />
      </div>
      <div className="mt-3 flex gap-2">
        <Link
          href={`/admin/coupons/${coupon.id}`}
          className={`${adminSecondaryButton} flex-1`}
        >
          <Pencil aria-hidden="true" className="h-4 w-4" />
          Edit
        </Link>
        <form action={deleteCouponAction.bind(null, coupon.id)} className="flex-1">
          <ConfirmSubmitButton
            message={`Delete coupon "${coupon.code}"? Customers will no longer be able to use it.`}
            className={`${adminSmallDangerButton} h-11 w-full text-sm`}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete
          </ConfirmSubmitButton>
        </form>
      </div>
    </li>
  );
}
