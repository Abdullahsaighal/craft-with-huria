import Link from "next/link";
import { Check, X } from "lucide-react";
import {
  PRICE_BANDS,
  buildShopHref,
  type PriceBandId,
  type ShopQuery,
} from "@/lib/shop/filters";
import type { Category } from "@/types/catalog";

interface CategoryPillsProps {
  categories: Category[];
  query: ShopQuery;
  counts: Record<string, number>;
  totalCount: number;
}

export function CategoryPills({
  categories,
  query,
  counts,
  totalCount,
}: CategoryPillsProps) {
  if (categories.length === 0) return null;

  const pillBase =
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors";
  const activeClass = "border-brand bg-brand text-white";
  const inactiveClass =
    "border-line bg-white text-ink hover:border-brand/40 hover:text-brand";

  return (
    <nav aria-label="Shop by category" className="-mx-4 sm:mx-0">
      <ul className="flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <li className="shrink-0">
          <Link
            href={buildShopHref(query, { category: "" })}
            scroll={false}
            aria-current={query.category === "" ? "true" : undefined}
            className={`${pillBase} ${
              query.category === "" ? activeClass : inactiveClass
            }`}
          >
            All
            <span
              className={`text-xs ${
                query.category === ""
                  ? "text-white/75"
                  : "text-ink-soft"
              }`}
            >
              {totalCount}
            </span>
          </Link>
        </li>
        {categories.map((category) => {
          const active = query.category === category.slug;
          return (
            <li key={category.slug} className="shrink-0">
              <Link
                href={buildShopHref(query, { category: category.slug })}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`${pillBase} ${active ? activeClass : inactiveClass}`}
              >
                {category.name}
                <span
                  className={`text-xs ${
                    active ? "text-white/75" : "text-ink-soft"
                  }`}
                >
                  {counts[category.slug] ?? 0}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

interface FilterPanelProps {
  query: ShopQuery;
  priceCounts: Record<PriceBandId, number>;
  stockCount: number;
}

export function FilterPanel({
  query,
  priceCounts,
  stockCount,
}: FilterPanelProps) {
  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
          Price
        </h2>
        <ul className="mt-2.5 space-y-0.5">
          {PRICE_BANDS.map((band) => {
            const active = query.price === band.id;
            return (
              <li key={band.id}>
                <Link
                  href={buildShopHref(query, { price: band.id })}
                  scroll={false}
                  aria-current={active ? "true" : undefined}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    active
                      ? "bg-brand-soft font-semibold text-brand"
                      : "text-ink/80 hover:bg-sand hover:text-brand"
                  }`}
                >
                  <span>{band.label}</span>
                  <span
                    className={`text-xs ${
                      active ? "text-brand/70" : "text-ink-soft"
                    }`}
                  >
                    {priceCounts[band.id] ?? 0}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
          Availability
        </h2>
        <Link
          href={buildShopHref(query, { inStockOnly: !query.inStockOnly })}
          scroll={false}
          aria-current={query.inStockOnly ? "true" : undefined}
          className={`mt-2.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
            query.inStockOnly
              ? "bg-brand-soft font-semibold text-brand"
              : "text-ink/80 hover:bg-sand hover:text-brand"
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
              query.inStockOnly
                ? "border-brand bg-brand text-white"
                : "border-line bg-white"
            }`}
          >
            {query.inStockOnly ? <Check className="h-3 w-3" /> : null}
          </span>
          <span className="flex-1">In stock only</span>
          <span className="text-xs text-ink-soft">{stockCount}</span>
        </Link>
      </div>
    </div>
  );
}

interface ActiveFilterChipsProps {
  query: ShopQuery;
  categoryName?: string;
}

export function ActiveFilterChips({
  query,
  categoryName,
}: ActiveFilterChipsProps) {
  const chips: { key: string; label: string; href: string }[] = [];

  if (query.q) {
    chips.push({
      key: "q",
      label: `Search: â€œ${query.q}â€`,
      href: buildShopHref(query, { q: "" }),
    });
  }
  if (query.category) {
    chips.push({
      key: "category",
      label: categoryName ?? query.category,
      href: buildShopHref(query, { category: "" }),
    });
  }
  if (query.price !== "all") {
    const band = PRICE_BANDS.find((item) => item.id === query.price);
    if (band) {
      chips.push({
        key: "price",
        label: band.label,
        href: buildShopHref(query, { price: "all" }),
      });
    }
  }
  if (query.inStockOnly) {
    chips.push({
      key: "stock",
      label: "In stock only",
      href: buildShopHref(query, { inStockOnly: false }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:border-brand/40 hover:bg-brand/10"
        >
          {chip.label}
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      ))}
      <Link
        href="/shop"
        scroll={false}
        className="px-2 py-1 text-xs font-semibold text-ink-soft underline-offset-4 transition-colors hover:text-brand hover:underline"
      >
        Clear all
      </Link>
    </div>
  );
}
