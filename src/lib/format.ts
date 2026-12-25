import { siteConfig } from "@/config/site";

export function formatPrice(amount: number): string {
  const formatted = amount.toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  });
  return `${siteConfig.currencySymbol} ${formatted}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
