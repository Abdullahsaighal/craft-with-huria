import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ChevronDown,
  ChevronRight,
  MessageCircle,
  Search,
  SearchX,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { ShopSkeleton } from "@/components/shop/shop-skeleton";
import { SortSelect } from "@/components/shop/sort-select";
import {
  ActiveFilterChips,
  CategoryPills,
  FilterPanel,
} from "@/components/shop/shop-filters";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { buildMetadata } from "@/lib/seo";
import {
  PRICE_BANDS,
  countActiveFilters,
  filterProducts,
  isPriceInBand,
  normalizeShopQuery,
  parseShopQuery,
  sortProducts,
  type PriceBandId,
} from "@/lib/shop/filters";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const SHOP_DESCRIPTION =
  "Browse handmade gifts, handcrafted bouquets and thoughtful gift sets from Craft with Huria. Filter by category, price and availability. 50% advance payment required; Cash on Delivery across Pakistan.";

export const metadata: Metadata = buildMetadata({
  title: "All Gifts",
  description: SHOP_DESCRIPTION,
  path: "/shop",
});

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopContent({
  searchParams,
}: Pick<PageProps<"/shop">, "searchParams">) {
  const rawParams = await searchParams;
  const { products, categories } = await getCatalog();
  const query = normalizeShopQuery(parseShopQuery(rawParams), categories);
  const activeCategory = categories.find(
    (category) => category.slug === query.category,
  );

  const categoryBase = filterProducts(products, { ...query, category: "" });
  const categoryCounts: Record<string, number> = {};
  for (const product of categoryBase) {
    categoryCounts[product.categorySlug] =
      (categoryCounts[product.categorySlug] ?? 0) + 1;
  }

  const priceBase = filterProducts(products, { ...query, price: "all" });
  const priceCounts = Object.fromEntries(
    PRICE_BANDS.map((band) => [
      band.id,
      priceBase.filter((product) => isPriceInBand(product.price, band.id))
        .length,
    ]),
  ) as Record<PriceBandId, number>;

  const stockCount = filterProducts(products, {
    ...query,
    inStockOnly: false,
  }).length;

  const visibleProducts = sortProducts(
    filterProducts(products, query),
    query.sort,
  );
  const activeFilters = countActiveFilters(query);
  const catalogIsEmpty = products.length === 0;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line/70 bg-sand/80 py-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots opacity-30 [mask-image:linear-gradient(to_right,black,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-soft/80 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-accent-soft/70 blur-3xl"
        />
        <div className="container-page relative">
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-ink-soft shadow-sm backdrop-blur"
          >
            <Link href="/" className="transition-colors hover:text-brand">
              Home
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            {activeCategory ? (
              <>
                <Link
                  href="/shop"
                  className="transition-colors hover:text-brand"
                >
                  All Gifts
                </Link>
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                <span aria-current="page" className="text-ink">
                  {activeCategory.name}
                </span>
              </>
            ) : (
              <span aria-current="page" className="text-ink">
                All Gifts
              </span>
            )}
          </nav>

          <h1 className="mt-4 font-display text-3xl leading-[1.12] text-ink sm:text-4xl lg:text-5xl">
            {activeCategory ? activeCategory.name : "All Gifts"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            {activeCategory
              ? activeCategory.description ||
                SHOP_DESCRIPTION
              : SHOP_DESCRIPTION}
          </p>
        </div>
      </section>

      <section className="bg-sand-light/70 py-8 sm:py-10">
        <div className="container-page">
          <CategoryPills
            categories={categories}
            query={query}
            counts={categoryCounts}
            totalCount={categoryBase.length}
          />

          <div className="mt-7 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-7">
                <FilterPanel
                  query={query}
                  priceCounts={priceCounts}
                  stockCount={stockCount}
                />

                <div className="on-dark rounded-2xl bg-brand p-5 text-white">
                  <p className="font-display text-lg leading-snug">
                    Not sure what to pick?
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-sand/80">
                    Tell us about the occasion and budget — we&apos;ll suggest
                    something that fits.
                  </p>
                  <a
                    href={getWhatsAppUrl(
                      `Hello ${siteConfig.name}, I need help choosing a product.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-whatsapp text-xs font-semibold text-white transition-colors hover:bg-whatsapp-dark"
                  >
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </aside>

            <div className="min-w-0">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <form
                  action="/shop"
                  method="get"
                  role="search"
                  className="relative w-full max-w-md"
                >
                  {query.category ? (
                    <input
                      type="hidden"
                      name="category"
                      value={query.category}
                    />
                  ) : null}
                  {query.sort !== "featured" ? (
                    <input type="hidden" name="sort" value={query.sort} />
                  ) : null}
                  {query.price !== "all" ? (
                    <input type="hidden" name="price" value={query.price} />
                  ) : null}
                  {query.inStockOnly ? (
                    <input type="hidden" name="stock" value="1" />
                  ) : null}
                  <label htmlFor="shop-search" className="sr-only">
                    Search in shop
                  </label>
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                  />
                  <input
                    key={query.q}
                    id="shop-search"
                    type="search"
                    name="q"
                    defaultValue={query.q}
                    placeholder="Search in shop…"
                    autoComplete="off"
                    className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-24 text-sm text-ink placeholder:text-ink-soft/80 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
                  >
                    Search
                  </button>
                </form>

                <SortSelect query={query} />
              </div>

              <details className="group mt-4 rounded-2xl border border-line bg-white lg:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  <span className="inline-flex items-center gap-2">
                    Filters
                    {activeFilters > 0 ? (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-semibold text-white">
                        {activeFilters}
                      </span>
                    ) : null}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 text-ink-soft transition-transform group-open:rotate-180"
                  />
                </summary>
                <div className="border-t border-line px-4 py-4">
                  <FilterPanel
                    query={query}
                    priceCounts={priceCounts}
                    stockCount={stockCount}
                  />
                </div>
              </details>

              <ActiveFilterChips
                query={query}
                categoryName={activeCategory?.name}
              />

              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
                <span>
                  Showing{" "}
                  <span className="font-semibold text-ink">
                    {visibleProducts.length}
                  </span>{" "}
                  {catalogIsEmpty
                    ? "products"
                    : visibleProducts.length === 1
                      ? "product"
                      : "products"}
                </span>
                {query.q ? (
                  <span>
                    for{" "}
                    <span className="font-medium text-ink">
                      “{query.q}”
                    </span>
                  </span>
                ) : null}
              </div>

              {visibleProducts.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <SearchX aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <h2 className="mt-5 font-display text-2xl text-ink">
                    {catalogIsEmpty
                      ? "Our shelves are being restocked"
                      : "No products match your filters"}
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                    {catalogIsEmpty
                      ? "New gifts are on their way. Message us on WhatsApp and we'll help you find something you'll love."
                      : "Try removing a filter, widening your price range or searching for something else."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {activeFilters > 0 ? (
                      <Link
                        href="/shop"
                        className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                      >
                        Clear all filters
                      </Link>
                    ) : null}
                    <a
                      href={getWhatsAppUrl(
                        `Hello ${siteConfig.name}, I'm looking for a product I couldn't find on your website.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-whatsapp hover:text-whatsapp-dark"
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <Reveal delay={0.05} className="mt-6">
                  <ul className="grid list-none grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
                    {visibleProducts.map((product) => (
                      <li key={product.id}>
                        <ProductCard product={product} />
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
