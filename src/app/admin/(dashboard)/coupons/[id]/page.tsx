import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { CouponForm } from "@/components/admin/coupon-form";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { adminCardClass } from "@/components/admin/form-styles";
import { getCouponById } from "@/lib/admin/data";
import {
  couponStatusLabels,
  formatAdminDateTime,
  getCouponStatus,
} from "@/lib/admin/format";
import { couponToFormInput } from "@/lib/admin/validation";
import { deleteCouponAction } from "@/app/admin/(dashboard)/coupons/actions";

export const metadata: Metadata = {
  title: "Edit coupon",
};

export default function EditCouponPage({
  params,
  searchParams,
}: PageProps<"/admin/coupons/[id]">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditCouponContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditCouponContent({
  params,
  searchParams,
}: Pick<PageProps<"/admin/coupons/[id]">, "params" | "searchParams">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const coupon = await getCouponById(id);

  if (!coupon) notFound();

  const created = query.created === "1";
  const status = getCouponStatus(coupon);

  return (
    <div>
      <AdminPageHeading
        title={coupon.code}
        description={`${couponStatusLabels[status]} · used ${coupon.usedCount} ${
          coupon.usedCount === 1 ? "time" : "times"
        } · created ${formatAdminDateTime(coupon.createdAt)}`}
        backHref="/admin/coupons"
        backLabel="Back to coupons"
      />

      {created ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Coupon created.</span>
        </div>
      ) : null}

      <div className="mt-8">
        <CouponForm
          mode="edit"
          couponId={coupon.id}
          initialValues={couponToFormInput(coupon)}
          usedCount={coupon.usedCount}
        />
      </div>

      <section className={`${adminCardClass} mt-6 border-danger/25 p-5 sm:p-6`}>
        <h2 className="text-base font-semibold text-danger">Danger zone</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-soft">
          Deleting a coupon is permanent. Existing orders keep their saved
          discount and coupon code
          {coupon.usedCount > 0
            ? `, and this coupon has already been used ${coupon.usedCount} ${coupon.usedCount === 1 ? "time" : "times"}.`
            : "."}
        </p>
        <form action={deleteCouponAction.bind(null, coupon.id)} className="mt-4">
          <ConfirmSubmitButton
            message={`Delete coupon "${coupon.code}"? Customers will no longer be able to use it.`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-danger/25 bg-white px-5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete coupon
          </ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
