import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { absoluteUrl } from "@/lib/seo";

const staticEntries: MetadataRoute.Sitemap = [
  { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
  { url: absoluteUrl("/shop"), changeFrequency: "daily", priority: 0.9 },
  { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.5 },
  { url: absoluteUrl("/shipping"), changeFrequency: "monthly", priority: 0.4 },
  { url: absoluteUrl("/returns"), changeFrequency: "monthly", priority: 0.4 },
  { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
  { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 },
  { url: absoluteUrl("/track-order"), changeFrequency: "monthly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories } = await getCatalog();

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absoluteUrl(`/shop?category=${encodeURIComponent(category.slug)}`),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteUrl(`/product/${encodeURIComponent(product.slug)}`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
