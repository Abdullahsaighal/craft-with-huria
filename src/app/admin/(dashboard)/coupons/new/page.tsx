import type { Metadata } from "next";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { CouponForm } from "@/components/admin/coupon-form";
import { defaultCouponFormValues } from "@/lib/admin/validation";

export const metadata: Metadata = {
  title: "Add coupon",
};

export default function NewCouponPage() {
  return (
    <div>
      <AdminPageHeading
        title="Add coupon"
        description="Create a discount code customers can apply at checkout."
        backHref="/admin/coupons"
        backLabel="Back to coupons"
      />

      <div className="mt-8">
        <CouponForm mode="create" initialValues={defaultCouponFormValues()} />
      </div>
    </div>
  );
}
