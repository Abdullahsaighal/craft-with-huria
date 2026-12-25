import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Store, Trash2 } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import {
  adminCardClass,
  adminSecondaryButton,
} from "@/components/admin/form-styles";
import { getCategoryById } from "@/lib/admin/data";
import { categoryToFormInput } from "@/lib/admin/validation";
import { deleteCategoryAction } from "@/app/admin/(dashboard)/categories/actions";

export const metadata: Metadata = {
  title: "Edit category",
};

export default function EditCategoryPage({
  params,
  searchParams,
}: PageProps<"/admin/categories/[id]">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditCategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditCategoryContent({
  params,
  searchParams,
}: Pick<PageProps<"/admin/categories/[id]">, "params" | "searchParams">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const category = await getCategoryById(id);

  if (!category) notFound();

  const created = query.created === "1";
  const productCount = category.productCount ?? 0;

  return (
    <div>
      <AdminPageHeading
        title={category.name}
        description="Update the category name, image and display order."
        backHref="/admin/categories"
        backLabel="Back to categories"
        actions={
          <Link
            href={`/shop?category=${encodeURIComponent(category.slug)}`}
            target="_blank"
            rel="noreferrer"
            className={adminSecondaryButton}
          >
            <Store aria-hidden="true" className="h-4 w-4" />
            View in shop
          </Link>
        }
      />

      {created ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Category created.</span>
        </div>
      ) : null}

      <div className="mt-8">
        <CategoryForm
          mode="edit"
          categoryId={category.id}
          initialValues={categoryToFormInput(category)}
        />
      </div>

      <section className={`${adminCardClass} mt-6 border-danger/25 p-5 sm:p-6`}>
        <h2 className="text-base font-semibold text-danger">Danger zone</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-soft">
          {productCount > 0
            ? `This category has ${productCount} ${productCount === 1 ? "product" : "products"}. Deleting it will not delete the products — they become uncategorised and can be reassigned at any time.`
            : "Deleting this category cannot be undone."}
        </p>
        <form action={deleteCategoryAction.bind(null, category.id)} className="mt-4">
          <ConfirmSubmitButton
            message={`Delete the "${category.name}" category?${productCount > 0 ? ` ${productCount} ${productCount === 1 ? "product" : "products"} will become uncategorised.` : ""}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-danger/25 bg-white px-5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete category
          </ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
