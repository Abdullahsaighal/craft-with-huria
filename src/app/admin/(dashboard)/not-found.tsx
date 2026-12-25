import Link from "next/link";
import { SearchX } from "lucide-react";
import { adminPrimaryButton, adminSecondaryButton } from "@/components/admin/form-styles";

export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-line bg-white px-6 py-16 text-center shadow-sm">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
        <SearchX aria-hidden="true" className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-display text-2xl text-ink">
        We couldn&apos;t find that record
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
        It may have been deleted, or the link might be incorrect.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/admin" className={adminPrimaryButton}>
          Back to dashboard
        </Link>
        <Link href="/admin/products" className={adminSecondaryButton}>
          View products
        </Link>
      </div>
    </div>
  );
}
