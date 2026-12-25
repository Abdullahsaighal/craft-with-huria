"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2 } from "lucide-react";
import {
  SHOP_SORTS,
  buildShopHref,
  type ShopQuery,
  type ShopSort,
} from "@/lib/shop/filters";

export function SortSelect({ query }: { query: ShopQuery }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="shop-sort"
        className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft"
      >
        Sort by
      </label>
      <div className="relative">
        <select
          id="shop-sort"
          value={query.sort}
          aria-busy={pending}
          onChange={(event) => {
            const nextSort = event.target.value as ShopSort;
            const href = buildShopHref({ ...query, sort: nextSort });
            startTransition(() => {
              router.push(href, { scroll: false });
            });
          }}
          className="h-11 w-full appearance-none rounded-full border border-line bg-white pl-4 pr-10 text-sm font-medium text-ink transition-colors hover:border-brand/40 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 sm:w-52"
        >
          {SHOP_SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
        />
        {pending ? (
          <Loader2
            aria-hidden="true"
            className="absolute -left-6 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand"
          />
        ) : null}
      </div>
    </div>
  );
}
