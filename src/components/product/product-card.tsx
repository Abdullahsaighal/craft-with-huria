import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/catalog";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];
  const outOfStock = product.stock <= 0;

  return (
    <div className="group relative flex h-full flex-col">
      <Link href={`/product/${product.slug}`} className="block rounded-2xl">
        <div className="card-shine relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-sand shadow-sm ring-1 ring-black/5 transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-card group-hover:ring-brand/10">
          {image ? (
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            />
          ) : null}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/35 via-ink/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />

          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.isNew ? (
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand shadow-sm backdrop-blur">
                New
              </span>
            ) : null}
            {product.isBestSeller ? (
              <span className="rounded-full bg-accent-dark px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
                Best Seller
              </span>
            ) : null}
          </div>

          {outOfStock ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                Out of stock
              </span>
            </div>
          ) : null}

          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 translate-y-2 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-brand opacity-0 shadow-card backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            View gift
          </span>

          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 inline-flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-brand opacity-0 shadow-card transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-3.5 px-0.5">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-dark transition-colors group-hover:text-accent sm:text-[11px]">
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-accent transition-transform duration-300 group-hover:scale-150"
            />
            {product.categoryName}
          </p>
          <h3 className="mt-1.5 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-brand sm:text-[15px]">
            {product.name}
          </h3>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <span className="text-base font-semibold text-ink">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice ? (
              <span className="text-xs text-ink-soft line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>
        </div>
      </Link>

      <WishlistButton
        product={product}
        className="absolute right-3 top-3 z-10"
      />
    </div>
  );
}
