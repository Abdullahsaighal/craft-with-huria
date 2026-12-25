import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  CheckCircle2,
  FolderTree,
  ImageIcon,
  Pencil,
  Plus,
  Tags,
  Trash2,
} from "lucide-react";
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
import { listCategories } from "@/lib/admin/data";
import { deleteCategoryAction } from "@/app/admin/(dashboard)/categories/actions";
import type { AdminCategory } from "@/types/admin";

export const metadata: Metadata = {
  title: "Categories",
};

export default function AdminCategoriesPage({
  searchParams,
}: PageProps<"/admin/categories">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <CategoriesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoriesContent({
  searchParams,
}: Pick<PageProps<"/admin/categories">, "searchParams">) {
  const params = await searchParams;
  const deleted = params.deleted === "1";
  const categories = await listCategories();
  const totalProducts = categories.reduce(
    (sum, category) => sum + (category.productCount ?? 0),
    0,
  );

  return (
    <div>
      <AdminPageHeading
        title="Categories"
        description="Organise products into categories for the shop navigation, filters and homepage."
        actions={
          <Link href="/admin/categories/new" className={adminPrimaryButton}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add category
          </Link>
        }
      />

      {deleted ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Category deleted. Products that were in it are now uncategorised.
          </span>
        </div>
      ) : null}

      {categories.length === 0 ? (
        <div className={`${adminCardClass} mt-8 px-5 py-12 text-center`}>
          <FolderTree aria-hidden="true" className="mx-auto h-9 w-9 text-ink-soft/50" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            No categories yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            Create categories like Baby &amp; Newborn Gifts, Chocolate Bouquets or Gift Hampers
            Fragrance so customers can browse by room and product type.
          </p>
          <Link href="/admin/categories/new" className={`${adminPrimaryButton} mt-5`}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add your first category
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink-soft">
            <span className="font-semibold text-ink">{categories.length}</span>{" "}
            {categories.length === 1 ? "category" : "categories"} ·{" "}
            {totalProducts} {totalProducts === 1 ? "product" : "products"}{" "}
            assigned
          </p>

          <div className={`${adminCardClass} mt-3 hidden overflow-hidden lg:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-sand-light/60 text-xs uppercase tracking-wider text-ink-soft">
                    <th scope="col" className="px-5 py-3 font-semibold">Category</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Description</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Order</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Products</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id} className="border-b border-line/70 last:border-b-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <CategoryThumb category={category} />
                          <div className="min-w-0">
                            <Link
                              href={`/admin/categories/${category.id}`}
                              className="block max-w-[220px] truncate font-semibold text-ink hover:text-brand"
                            >
                              {category.name}
                            </Link>
                            <p className="max-w-[220px] truncate text-xs text-ink-soft">
                              /{category.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[280px] px-3 py-3 text-xs leading-relaxed text-ink-soft">
                        <span className="line-clamp-2">
                          {category.description || "—"}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-ink-soft">{category.sortOrder}</td>
                      <td className="px-3 py-3">
                        <Link
                          href={`/admin/products?category=${category.id}`}
                          className="text-sm font-medium text-brand hover:text-accent-dark"
                        >
                          {category.productCount ?? 0}{" "}
                          {(category.productCount ?? 0) === 1 ? "product" : "products"}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/categories/${category.id}`}
                            className={adminSmallButton}
                            aria-label={`Edit ${category.name}`}
                          >
                            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          <form action={deleteCategoryAction.bind(null, category.id)}>
                            <ConfirmSubmitButton
                              message={`Delete the "${category.name}" category? Products in it will become uncategorised.`}
                              className={adminSmallDangerButton}
                            >
                              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                              Delete
                            </ConfirmSubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="mt-3 space-y-3 lg:hidden">
            {categories.map((category) => (
              <li key={category.id} className={`${adminCardClass} p-4`}>
                <div className="flex items-start gap-3">
                  <CategoryThumb category={category} />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/categories/${category.id}`}
                      className="block font-semibold text-ink hover:text-brand"
                    >
                      {category.name}
                    </Link>
                    <p className="truncate text-xs text-ink-soft">
                      /{category.slug} · order {category.sortOrder}
                    </p>
                    {category.description ? (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                        {category.description}
                      </p>
                    ) : null}
                    <Link
                      href={`/admin/products?category=${category.id}`}
                      className="mt-1.5 inline-block text-xs font-semibold text-brand"
                    >
                      {category.productCount ?? 0}{" "}
                      {(category.productCount ?? 0) === 1 ? "product" : "products"} →
                    </Link>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/admin/categories/${category.id}`}
                    className={`${adminSecondaryButton} flex-1`}
                  >
                    <Pencil aria-hidden="true" className="h-4 w-4" />
                    Edit
                  </Link>
                  <form
                    action={deleteCategoryAction.bind(null, category.id)}
                    className="flex-1"
                  >
                    <ConfirmSubmitButton
                      message={`Delete the "${category.name}" category? Products in it will become uncategorised.`}
                      className={`${adminSmallDangerButton} h-11 w-full text-sm`}
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      Delete
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-5 flex items-center gap-1.5 text-xs text-ink-soft">
        <Tags aria-hidden="true" className="h-3.5 w-3.5" />
        Category changes appear on the storefront immediately after saving.
      </p>
    </div>
  );
}

function CategoryThumb({ category }: { category: AdminCategory }) {
  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-sand-light">
      {category.imageUrl ? (
        <Image
          src={category.imageUrl}
          alt={category.name}
          fill
          sizes="48px"
          unoptimized
          className="object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-ink-soft/60">
          <ImageIcon aria-hidden="true" className="h-5 w-5" />
        </span>
      )}
    </div>
  );
}
