import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, ExternalLink, Trash2 } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { ProductForm } from "@/components/admin/product-form";
import { ProductImagesManager } from "@/components/admin/product-images-manager";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import {
  adminCardClass,
  adminSecondaryButton,
} from "@/components/admin/form-styles";
import { getProductById, listCategories } from "@/lib/admin/data";
import { productToFormInput } from "@/lib/admin/validation";
import { deleteProductAction } from "@/app/admin/(dashboard)/products/actions";

export const metadata: Metadata = {
  title: "Edit product",
};

export default function EditProductPage({
  params,
  searchParams,
}: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditProductContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditProductContent({
  params,
  searchParams,
}: Pick<PageProps<"/admin/products/[id]">, "params" | "searchParams">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [product, categories] = await Promise.all([
    getProductById(id),
    listCategories(),
  ]);

  if (!product) notFound();

  const created = query.created === "1";

  return (
    <div>
      <AdminPageHeading
        title={product.name}
        description="Update product details, pricing, stock and photos."
        backHref="/admin/products"
        backLabel="Back to products"
        actions={
          <Link
            href={`/product/${product.slug}`}
            target="_blank"
            rel="noreferrer"
            className={adminSecondaryButton}
          >
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
            View in store
          </Link>
        }
      />

      {created ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Product created. Now add a few photos so customers can see it.
          </span>
        </div>
      ) : null}

      <div className="mt-8">
        <ProductForm
          mode="edit"
          productId={product.id}
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
          initialValues={productToFormInput(product)}
        />
      </div>

      <div className="mt-10">
        <ProductImagesManager
          productId={product.id}
          productName={product.name}
          images={product.images}
        />
      </div>

      <section className={`${adminCardClass} mt-6 border-danger/25 p-5 sm:p-6`}>
        <h2 className="text-base font-semibold text-danger">Danger zone</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-soft">
          Deleting a product removes it from the store, deletes its images from
          storage and cannot be undone. Existing orders keep their saved item
          details.
        </p>
        <form action={deleteProductAction.bind(null, product.id)} className="mt-4">
          <ConfirmSubmitButton
            message={`Delete "${product.name}"? This cannot be undone.`}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-full border border-danger/25 bg-white px-5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete product
          </ConfirmSubmitButton>
        </form>
      </section>
    </div>
  );
}
