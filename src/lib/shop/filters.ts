import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/types/catalog";

export const SHOP_SORTS = [
  { value: "featured", label: "Featured" },
  { value: "new", label: "Newest" },
  { value: "best-selling", label: "Best selling" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A–Z" },
] as const;

export type ShopSort = (typeof SHOP_SORTS)[number]["value"];

export type PriceBandId =
  | "all"
  | "under-2500"
  | "2500-5000"
  | "5000-15000"
  | "15000-50000"
  | "50000-plus";

export interface PriceBand {
  id: PriceBandId;
  label: string;
  min: number;
  max: number | null;
}

export const PRICE_BANDS: PriceBand[] = [
  { id: "all", label: "All prices", min: 0, max: null },
  { id: "under-2500", label: `Under ${formatPrice(2500)}`, min: 0, max: 2500 },
  {
    id: "2500-5000",
    label: `${formatPrice(2500)} – ${formatPrice(4999)}`,
    min: 2500,
    max: 5000,
  },
  {
    id: "5000-15000",
    label: `${formatPrice(5000)} – ${formatPrice(14999)}`,
    min: 5000,
    max: 15000,
  },
  {
    id: "15000-50000",
    label: `${formatPrice(15000)} – ${formatPrice(49999)}`,
    min: 15000,
    max: 50000,
  },
  {
    id: "50000-plus",
    label: `${formatPrice(50000)} & above`,
    min: 50000,
    max: null,
  },
];

export interface ShopQuery {
  q: string;
  category: string;
  sort: ShopSort;
  price: PriceBandId;
  inStockOnly: boolean;
}

export const DEFAULT_SHOP_QUERY: ShopQuery = {
  q: "",
  category: "",
  sort: "featured",
  price: "all",
  inStockOnly: false,
};

export type RawSearchParams = Record<
  string,
  string | string[] | undefined
>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseShopQuery(raw: RawSearchParams): ShopQuery {
  const sortValue = firstValue(raw.sort);
  const priceValue = firstValue(raw.price);
  const stockValue = firstValue(raw.stock);
  const categoryValue = firstValue(raw.category).trim().toLowerCase();

  return {
    q: firstValue(raw.q).trim().slice(0, 80),
    category: /^[a-z0-9-]+$/.test(categoryValue) ? categoryValue : "",
    sort: SHOP_SORTS.some((option) => option.value === sortValue)
      ? (sortValue as ShopSort)
      : "featured",
    price: PRICE_BANDS.some((band) => band.id === priceValue)
      ? (priceValue as PriceBandId)
      : "all",
    inStockOnly: stockValue === "1" || stockValue === "true",
  };
}

export function normalizeShopQuery(
  query: ShopQuery,
  categories: Category[],
): ShopQuery {
  if (query.category && !categories.some((c) => c.slug === query.category)) {
    return { ...query, category: "" };
  }
  return query;
}

export function isPriceInBand(price: number, bandId: PriceBandId): boolean {
  const band = PRICE_BANDS.find((item) => item.id === bandId) ?? PRICE_BANDS[0];
  if (price < band.min) return false;
  if (band.max !== null && price >= band.max) return false;
  return true;
}

export function matchesSearch(product: Product, search: string): boolean {
  const tokens = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = [
    product.name,
    product.categoryName,
    product.categorySlug,
    product.shortDescription,
    product.description,
    ...product.colors.map((color) => color.name),
    ...product.sizes,
  ]
    .join(" ")
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}

export function filterProducts(
  products: Product[],
  query: ShopQuery,
): Product[] {
  return products.filter((product) => {
    if (query.category && product.categorySlug !== query.category) return false;
    if (query.inStockOnly && product.stock <= 0) return false;
    if (!isPriceInBand(product.price, query.price)) return false;
    if (!matchesSearch(product, query.q)) return false;
    return true;
  });
}

export function sortProducts(products: Product[], sort: ShopSort): Product[] {
  const sorted = [...products];

  switch (sort) {
    case "new":
      sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
      break;
    case "best-selling":
      sorted.sort(
        (a, b) =>
          Number(b.isBestSeller) - Number(a.isBestSeller) ||
          Number(b.isFeatured) - Number(a.isFeatured),
      );
      break;
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "name-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      sorted.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          Number(b.isBestSeller) - Number(a.isBestSeller),
      );
  }

  return sorted;
}

export function buildShopHref(
  base: ShopQuery,
  overrides: Partial<ShopQuery> = {},
): string {
  const query = { ...base, ...overrides };
  const params = new URLSearchParams();

  if (query.q.trim()) params.set("q", query.q.trim());
  if (query.category) params.set("category", query.category);
  if (query.sort !== "featured") params.set("sort", query.sort);
  if (query.price !== "all") params.set("price", query.price);
  if (query.inStockOnly) params.set("stock", "1");

  const search = params.toString();
  return search ? `/shop?${search}` : "/shop";
}

export function countActiveFilters(query: ShopQuery): number {
  let count = 0;
  if (query.q) count += 1;
  if (query.category) count += 1;
  if (query.price !== "all") count += 1;
  if (query.inStockOnly) count += 1;
  return count;
}
