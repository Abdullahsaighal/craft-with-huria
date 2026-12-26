"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  ImageOff,
  MessageCircle,
  ShoppingBag,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { addToCart } from "@/lib/store/cart-store";
import {
  removeFromWishlist,
  useWishlist,
} from "@/lib/store/wishlist-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function WishlistPageContent() {
  const { items, hydrated } = useWishlist();

  return (
    <div>
      <section className="border-b border-line/70 bg-sand/80 py-10 sm:py-12">
        <div className="container-page">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-ink-soft"
          >
            <Link href="/" className="transition-colors hover:text-brand">
              Home
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            <span aria-current="page" className="text-ink">
              Wishlist
            </span>
          </nav>
          <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
            Your wishlist
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Save the pieces you love and add them to your cart whenever
            you&apos;re ready.
          </p>
        </div>
      </section>

      <section className="bg-sand-light/70 py-8 sm:py-10">
        <div className="container-page">
          {!hydrated ? (
            <div
              aria-hidden="true"
              className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
            >
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-line bg-white"
                >
                  <div className="skeleton aspect-[4/5] rounded-none" />
                  <div className="space-y-2 p-4">
                    <div className="skeleton h-3 w-20" />
                    <div className="skeleton h-4 w-3/4" />
                    <div className="skeleton h-4 w-24" />
                    <div className="skeleton h-10 w-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-danger/5 text-danger">
                <Heart aria-hidden="true" className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-display text-2xl text-ink">
                Your wishlist is empty
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Tap the heart on any product to save it here for later — it
                stays on this device even if you close the site.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  Explore products
                </Link>
                <a
                  href={getWhatsAppUrl(
                    `Hello ${siteConfig.name}, I'm looking for a product recommendation.`,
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
            <>
              <p className="mb-5 text-sm text-ink-soft">
                <span className="font-semibold text-ink">{items.length}</span>{" "}
                {items.length === 1 ? "item" : "items"} saved
              </p>

              <ul className="grid list-none grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {items.map((item) => {
                  const compareAtPrice =
                    item.compareAtPrice !== null &&
                    item.compareAtPrice > item.price
                      ? item.compareAtPrice
                      : null;
                  const variantLabel = [item.defaultColor, item.defaultSize]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <li key={item.productId}>
                      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-soft">
                        <Link
                          href={`/product/${item.slug}`}
                          className="relative block aspect-[4/5] overflow-hidden bg-sand"
                        >
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.imageAlt || item.name}
                              fill
                              sizes="(min-width: 1024px) 25vw, 50vw"
                              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-ink-soft">
                              <ImageOff
                                aria-hidden="true"
                                className="h-7 w-7"
                              />
                            </span>
                          )}
                          {item.stock <= 0 ? (
                            <span className="absolute inset-0 flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
                              <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                                Out of stock
                              </span>
                            </span>
                          ) : null}
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            removeFromWishlist(item.productId)
                          }
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line/70 bg-white/95 text-ink shadow-card backdrop-blur transition-colors hover:bg-danger hover:text-white"
                        >
                          <X aria-hidden="true" className="h-4 w-4" />
                        </button>

                        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                            {item.categoryName}
                          </p>
                          <Link
                            href={`/product/${item.slug}`}
                            className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors hover:text-brand sm:text-[15px]"
                          >
                            {item.name}
                          </Link>

                          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
                            <span className="font-semibold text-ink">
                              {formatPrice(item.price)}
                            </span>
                            {compareAtPrice ? (
                              <span className="text-xs text-ink-soft line-through">
                                {formatPrice(compareAtPrice)}
                              </span>
                            ) : null}
                          </div>
                          {variantLabel ? (
                            <p className="mt-1 text-xs text-ink-soft">
                              {variantLabel}
                            </p>
                          ) : null}

                          <div className="mt-auto pt-4">
                            <button
                              type="button"
                              onClick={() =>
                                addToCart({
                                  productId: item.productId,
                                  slug: item.slug,
                                  name: item.name,
                                  categoryName: item.categoryName,
                                  price: item.price,
                                  compareAtPrice: item.compareAtPrice,
                                  imageUrl: item.imageUrl,
                                  imageAlt: item.imageAlt,
                                  color: item.defaultColor,
                                  size: item.defaultSize,
                                  quantity: 1,
                                  stock: item.stock,
                                })
                              }
                              disabled={item.stock <= 0}
                              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-ink/30"
                            >
                              <ShoppingBag
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                              {item.stock <= 0
                                ? "Out of stock"
                                : "Add to Cart"}
                            </button>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
