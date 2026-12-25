import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, ImageIcon, Pencil, Plus, Search, SearchX } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import {
  adminCardClass,
  adminInputClass,
  adminPrimaryButton,
  adminSecondaryButton,
  adminSelectClass,
  adminSmallButton,
} from "@/components/admin/form-styles";
import { ActiveBadge, AdminBadge } from "@/components/admin/status-badge";
import { listCategories, listProductItems } from "@/lib/admin/data";
import { formatPrice } from "@/lib/format";
import type { AdminProductListItem, AdminCategory } from "@/types/admin";

export const metadata: Metadata = {
  title: "Products",
};

type ProductStatusFilter = "all" | "active" | "inactive" | "low-stock";

function parseStatus(value: string | string[] | undefined): ProductStatusFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "active" ||
    raw === "inactive" ||
    raw === "low-stock"
    ? raw
    : "all";
}

function readParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.trim() : "";
}

export default function AdminProductsPage({
  searchParams,
}: PageProps<"/admin/products">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsContent({
  searchParams,
}: Pick<PageProps<"/admin/products">, "searchParams">) {
  const params = await searchParams;
  const q = readParam(params.q).slice(0, 60);
  const categoryId = readParam(params.category);
  const status = parseStatus(params.status);
  const created = readParam(params.created) === "1";
  const deleted = readParam(params.deleted) === "1";

  const [products, categories] = await Promise.all([
    listProductItems(),
    listCategories(),
  ]);

  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const activeCategory = categoryId ? categoryMap.get(categoryId) : undefined;
  const normalizedQuery = q.toLowerCase();

  const visibleProducts = products.filter((product) => {
    if (status === "active" && !product.isActive) return false;
    if (status === "inactive" && product.isActive) return false;
    if (status === "low-stock" && !(product.isActive && product.stock <= 5)) {
      return false;
    }
    if (activeCategory && product.categoryId !== activeCategory.id) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = `${product.name} ${product.slug} ${product.categoryName}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const hasFilters = Boolean(q || activeCategory || status !== "all");

  return (
    <div>
      <AdminPageHeading
        title="Products"
        description="Add, edit and organise the products in your store."
        actions={
          <Link href="/admin/products/new" className={adminPrimaryButton}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add product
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
            Product created. Add photos below so it looks great in the store.
          </span>
        </div>
      ) : null}

      {deleted ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Product deleted.</span>
        </div>
      ) : null}

      <form
        method="get"
        action="/admin/products"
        role="search"
        className={`${adminCardClass} mt-6 grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_200px_170px_auto] sm:items-end`}
      >
        <div>
          <label htmlFor="products-search" className="mb-1.5 block text-sm font-medium text-ink">
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            />
            <input
              id="products-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Name, slug or category"
              maxLength={60}
              className={`${adminInputClass(false)} pl-10`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="products-category" className="mb-1.5 block text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="products-category"
            name="category"
            defaultValue={activeCategory?.id ?? ""}
            className={adminSelectClass(false)}
          >
            <option value="">All categories</option>
            {categories.map((category: AdminCategory) => (
              <option key={category.id} value={category.id}>
                {category.name} ({category.productCount ?? 0})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="products-status" className="mb-1.5 block text-sm font-medium text-ink">
            Status
          </label>
          <select
            id="products-status"
            name="status"
            defaultValue={status}
            className={adminSelectClass(false)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="low-stock">Low stock (≤ 5)</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button type="submit" className={`${adminSecondaryButton} flex-1 sm:flex-none`}>
            Filter
          </button>
          {hasFilters ? (
            <Link href="/admin/products" className={`${adminSmallButton} h-11 px-4`}>
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <p className="mt-5 text-sm text-ink-soft" aria-live="polite">
        Showing <span className="font-semibold text-ink">{visibleProducts.length}</span>{" "}
        of {products.length} {products.length === 1 ? "product" : "products"}
        {hasFilters ? " matching your filters." : "."}
      </p>

      {products.length === 0 ? (
        <div className={`${adminCardClass} mt-4 px-5 py-12 text-center`}>
          <ImageIcon aria-hidden="true" className="mx-auto h-9 w-9 text-ink-soft/50" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            No products yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            Add your first product to start selling. You can upload photos and
            set sizes, colours, pricing and stock.
          </p>
          <Link href="/admin/products/new" className={`${adminPrimaryButton} mt-5`}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add your first product
          </Link>
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className={`${adminCardClass} mt-4 px-5 py-12 text-center`}>
          <SearchX aria-hidden="true" className="mx-auto h-9 w-9 text-ink-soft/50" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            No matching products
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            Try a different search term or clear the filters.
          </p>
          <Link href="/admin/products" className={`${adminSecondaryButton} mt-5`}>
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          <div className={`${adminCardClass} mt-4 hidden overflow-hidden lg:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-sand-light/60 text-xs uppercase tracking-wider text-ink-soft">
                    <th scope="col" className="px-5 py-3 font-semibold">Product</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Category</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Price</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Stock</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProducts.map((product) => (
                    <tr key={product.id} className="border-b border-line/70 last:border-b-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <ProductThumb product={product} />
                          <div className="min-w-0">
                            <Link
                              href={`/admin/products/${product.id}`}
                              className="block max-w-[260px] truncate font-semibold text-ink hover:text-brand"
                            >
                              {product.name}
                            </Link>
                            <p className="max-w-[260px] truncate text-xs text-ink-soft">
                              /{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-ink-soft">{product.categoryName}</td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-ink">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-3 py-3">
                        <StockBadge stock={product.stock} />
                      </td>
                      <td className="px-3 py-3">
                        <ProductBadges product={product} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className={adminSmallButton}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="mt-4 space-y-3 lg:hidden">
            {visibleProducts.map((product) => (
              <li key={product.id} className={`${adminCardClass} p-4`}>
                <div className="flex items-start gap-3">
                  <ProductThumb product={product} />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="block font-semibold text-ink hover:text-brand"
                    >
                      {product.name}
                    </Link>
                    <p className="truncate text-xs text-ink-soft">
                      {product.categoryName} · /{product.slug}
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-ink">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <ActiveBadge active={product.isActive} />
                  <StockBadge stock={product.stock} />
                  {product.isFeatured ? <AdminBadge tone="brand">Featured</AdminBadge> : null}
                  {product.isNew ? <AdminBadge tone="brand">New</AdminBadge> : null}
                  {product.isBestSeller ? <AdminBadge tone="brand">Best seller</AdminBadge> : null}
                </div>
                <Link
                  href={`/admin/products/${product.id}`}
                  className={`${adminSecondaryButton} mt-3 w-full`}
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  Edit product
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ProductThumb({ product }: { product: AdminProductListItem }) {
  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-sand-light">
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.imageAlt || product.name}
          fill
          sizes="48px"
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

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <AdminBadge tone="danger">Out of stock</AdminBadge>;
  if (stock <= 5) return <AdminBadge tone="warning">{stock} left</AdminBadge>;
  return <AdminBadge tone="neutral">{stock} in stock</AdminBadge>;
}

function ProductBadges({ product }: { product: AdminProductListItem }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ActiveBadge active={product.isActive} />
      {product.isFeatured ? <AdminBadge tone="brand">Featured</AdminBadge> : null}
      {product.isNew ? <AdminBadge tone="brand">New</AdminBadge> : null}
      {product.isBestSeller ? <AdminBadge tone="brand">Best seller</AdminBadge> : null}
    </div>
  );
}
