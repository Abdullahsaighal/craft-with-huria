import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { absoluteUrl } from "@/lib/seo";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  tone?: "dark" | "light";
  className?: string;
}

export function Breadcrumbs({
  items,
  tone = "dark",
  className = "",
}: BreadcrumbsProps) {
  const linkClass =
    tone === "light"
      ? "transition-colors hover:text-white"
      : "transition-colors hover:text-brand";
  const currentClass = tone === "light" ? "text-white" : "text-ink";
  const chevronClass =
    tone === "light" ? "text-sand/40" : "text-ink-soft/60";

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs font-medium ${
        tone === "light" ? "text-sand/70" : "text-ink-soft"
      } ${className}`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
            {index > 0 ? (
              <ChevronRight aria-hidden="true" className={`h-3.5 w-3.5 ${chevronClass}`} />
            ) : null}
            {isLast || !item.href ? (
              <span
                aria-current={isLast ? "page" : undefined}
                className={isLast ? currentClass : undefined}
              >
                {item.label}
              </span>
            ) : (
              <Link href={item.href} className={linkClass}>
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function buildBreadcrumbJsonLd(
  entries: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: absoluteUrl(entry.path),
    })),
  };
}
