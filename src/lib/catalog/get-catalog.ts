import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { sampleCategories, sampleProducts } from "@/data/sample-catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type {
  Category,
  Product,
  ProductColor,
  ProductImage,
} from "@/types/catalog";

export interface Catalog {
  products: Product[];
  categories: Category[];
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number | null;
}

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  short_description: string | null;
  description: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  stock: number | null;
  sizes: string[] | null;
  colors: unknown;
  is_featured: boolean | null;
  is_new: boolean | null;
  is_best_seller: boolean | null;
}

interface ProductImageRow {
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number | null;
}

const sampleCatalog: Catalog = {
  products: sampleProducts,
  categories: sampleCategories,
};

function normalizeColors(value: unknown): ProductColor[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const name = (entry as { name?: unknown }).name;
    const hex = (entry as { hex?: unknown }).hex;
    if (typeof name !== "string" || typeof hex !== "string") return [];
    const cleanName = name.trim();
    const cleanHex = hex.trim();
    if (!cleanName || !cleanHex) return [];
    return [{ name: cleanName, hex: cleanHex }];
  });
}

function normalizeSizes(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function toPrice(value: number | string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Returns the storefront catalog. When Supabase is configured it reads live
 * data from the database (cached for hours and tagged "catalog" so admin
 * changes can refresh it). Otherwise — or if a request fails — the built-in
 * sample catalog is used so the storefront never crashes.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  if (!isSupabaseConfigured) {
    return sampleCatalog;
  }

  try {
    const supabase = createSupabasePublicClient();

    const [categoriesResult, productsResult, imagesResult] = await Promise.all([
      supabase
        .from("categories")
        .select("id, name, slug, description, image_url, sort_order")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("products")
        .select(
          "id, name, slug, category_id, short_description, description, price, compare_at_price, stock, sizes, colors, is_featured, is_new, is_best_seller",
        )
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("product_images")
        .select("product_id, url, alt, sort_order, created_at")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    const firstError =
      categoriesResult.error ?? productsResult.error ?? imagesResult.error;
    if (firstError) {
      throw firstError;
    }

    const categoryRows = (categoriesResult.data ?? []) as CategoryRow[];
    const productRows = (productsResult.data ?? []) as ProductRow[];
    const imageRows = (imagesResult.data ?? []) as ProductImageRow[];

    const imagesByProduct = new Map<string, ProductImage[]>();
    for (const row of imageRows) {
      if (!row.url) continue;
      const list = imagesByProduct.get(row.product_id) ?? [];
      list.push({ url: row.url, alt: row.alt?.trim() ?? "" });
      imagesByProduct.set(row.product_id, list);
    }

    const categories: Category[] = categoryRows.map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.description ?? "",
      imageUrl: row.image_url ?? "",
      imageAlt: `${row.name} collection`,
    }));

    const categoryById = new Map(categoryRows.map((row) => [row.id, row]));

    const products: Product[] = productRows.map((row) => {
      const category = row.category_id
        ? categoryById.get(row.category_id)
        : undefined;
      const price = toPrice(row.price) ?? 0;
      const compareAtPrice = toPrice(row.compare_at_price);

      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        categorySlug: category?.slug ?? "",
        categoryName: category?.name ?? "Uncategorised",
        price,
        compareAtPrice:
          compareAtPrice !== null && compareAtPrice > 0
            ? compareAtPrice
            : null,
        shortDescription: row.short_description ?? "",
        description: row.description ?? "",
        images: imagesByProduct.get(row.id) ?? [],
        colors: normalizeColors(row.colors),
        sizes: normalizeSizes(row.sizes),
        stock: Math.max(0, Math.floor(Number(row.stock) || 0)),
        isFeatured: Boolean(row.is_featured),
        isNew: Boolean(row.is_new),
        isBestSeller: Boolean(row.is_best_seller),
      };
    });

    return { products, categories };
  } catch (error) {
    console.error(
      "[catalog] Could not load the Supabase catalog. Showing the sample catalog instead.",
      error,
    );
    return sampleCatalog;
  }
}
