"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  ImageOff,
  MessageCircle,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { siteConfig } from "@/config/site";
import { calculateDeliveryFee } from "@/lib/checkout/pricing";
import { formatPrice } from "@/lib/format";
import {
  getAdvancePaymentAmount,
  getRemainingPaymentAmount,
} from "@/lib/payments/advance";
import {
  getCartCount,
  getCartItemKey,
  getCartSubtotal,
  removeFromCart,
  updateCartQuantity,
  useCart,
} from "@/lib/store/cart-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function CartPageContent({
  deliveryFee,
  freeDeliveryThreshold,
}: {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}) {
  const { items, hydrated } = useCart();

  const count = getCartCount(items);
  const subtotal = getCartSubtotal(items);
  const freeOnAll = freeDeliveryThreshold <= 0 || deliveryFee <= 0;
  const threshold = freeOnAll
    ? 0
    : Math.max(0, freeDeliveryThreshold);
  const estimatedDeliveryFee = calculateDeliveryFee(
    subtotal,
    deliveryFee,
    freeDeliveryThreshold,
  );
  const estimatedTotal = subtotal + estimatedDeliveryFee;
  const estimatedAdvance = getAdvancePaymentAmount(estimatedTotal);
  const estimatedBalance = getRemainingPaymentAmount(estimatedTotal);
  const freeDeliveryUnlocked =
    threshold > 0 ? subtotal >= threshold : subtotal > 0;
  const remainingForFree =
    threshold > 0 ? Math.max(0, threshold - subtotal) : 0;
  const progressPercent =
    threshold > 0
      ? Math.min(100, Math.round((subtotal / threshold) * 100))
      : 100;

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
              Cart
            </span>
          </nav>
          <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
            Your cart
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Review your picks, adjust quantities and proceed to checkout when
            ready.
          </p>
        </div>
      </section>

      <section className="bg-sand-light/70 py-8 sm:py-10">
        <div className="container-page">
          {!hydrated ? (
            <div
              aria-hidden="true"
              className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]"
            >
              <div className="space-y-3 rounded-3xl border border-line bg-white p-4 sm:p-5">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="skeleton h-28 w-24 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-2/3" />
                      <div className="skeleton h-3 w-1/3" />
                      <div className="skeleton h-8 w-32 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-3 rounded-3xl border border-line bg-white p-5">
                <div className="skeleton h-6 w-40" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-12 w-full rounded-full" />
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
                <ShoppingBag aria-hidden="true" className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-display text-2xl text-ink">
                Your cart is empty
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Looks like you haven&apos;t added anything yet. Browse our
                collection to find something for your home.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  Start shopping
                </Link>
                <a
                  href={getWhatsAppUrl(
                    `Hello ${siteConfig.name}, I need help finding a product.`,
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
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div>
                <div className="mb-3 flex items-center justify-between text-sm text-ink-soft">
                  <span>
                    <span className="font-semibold text-ink">{count}</span>{" "}
                    {count === 1 ? "item" : "items"} in your cart
                  </span>
                  <Link
                    href="/shop"
                    className="text-xs font-semibold text-brand transition-colors hover:text-accent-dark"
                  >
                    Continue shopping
                  </Link>
                </div>

                <ul className="list-none divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
                  {items.map((item) => {
                    const key = getCartItemKey(
                      item.productId,
                      item.color,
                      item.size,
                    );
                    const variantLabel = [item.color, item.size]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <li
                        key={key}
                        className="flex gap-4 p-4 sm:p-5"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-32 sm:w-28"
                        >
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.imageAlt || item.name}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-ink-soft">
                              <ImageOff
                                aria-hidden="true"
                                className="h-5 w-5"
                              />
                            </span>
                          )}
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                              {item.categoryName}
                            </p>
                            <Link
                              href={`/product/${item.slug}`}
                              className="mt-0.5 block text-sm font-semibold leading-snug text-ink transition-colors hover:text-brand sm:text-[15px]"
                            >
                              {item.name}
                            </Link>
                            {variantLabel ? (
                              <p className="mt-0.5 text-xs text-ink-soft">
                                {variantLabel}
                              </p>
                            ) : null}
                            <p className="mt-1 text-xs text-ink-soft">
                              {formatPrice(item.price)} each
                            </p>

                            {item.stock <= 0 ? (
                              <p className="mt-1.5 text-xs font-medium text-danger">
                                Out of stock — please remove this item.
                              </p>
                            ) : item.quantity >= item.stock ? (
                              <p className="mt-1.5 text-xs font-medium text-accent-dark">
                                Only {item.stock} available.
                              </p>
                            ) : null}

                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              <QuantityStepper
                                quantity={item.quantity}
                                max={Math.max(1, item.stock)}
                                onChange={(quantity) =>
                                  updateCartQuantity(key, quantity)
                                }
                                label={item.name}
                                size="md"
                                disabled={item.stock <= 0}
                              />
                              <button
                                type="button"
                                onClick={() => removeFromCart(key)}
                                aria-label={`Remove ${item.name} from cart`}
                                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
                              >
                                <Trash2
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                                Remove
                              </button>
                            </div>
                          </div>

                          <p className="shrink-0 text-base font-semibold text-ink sm:text-right">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <aside className="rounded-3xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24">
                <h2 className="font-display text-xl text-ink">
                  Order summary
                </h2>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">Subtotal</dt>
                    <dd className="font-semibold text-ink">
                      {formatPrice(subtotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">Delivery estimate</dt>
                    <dd className="font-semibold text-ink">
                      {estimatedDeliveryFee === 0
                        ? "Free"
                        : formatPrice(estimatedDeliveryFee)}
                    </dd>
                  </div>
                </dl>

                {freeOnAll ? (
                  <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-brand-soft p-3 text-xs font-medium text-brand">
                    <Truck aria-hidden="true" className="h-4 w-4" />
                    Free delivery on every order!
                  </p>
                ) : threshold > 0 ? (
                  freeDeliveryUnlocked ? (
                    <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-brand-soft p-3 text-xs font-medium text-brand">
                      <Truck aria-hidden="true" className="h-4 w-4" />
                      You&apos;ve unlocked free delivery!
                    </p>
                  ) : (
                    <div className="mt-4 rounded-xl bg-sand/70 p-3">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <Truck
                          aria-hidden="true"
                          className="h-4 w-4 text-brand"
                        />
                        <span>
                          Add{" "}
                          <span className="font-semibold">
                            {formatPrice(remainingForFree)}
                          </span>{" "}
                          more for free delivery
                        </span>
                      </p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand-dark">
                        <div
                          className="h-full rounded-full bg-brand transition-[width] duration-500"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )
                ) : null}

                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <span className="text-sm font-semibold text-ink">
                    Estimated total
                  </span>
                  <span className="font-display text-2xl text-ink">
                    {formatPrice(estimatedTotal)}
                  </span>
                </div>
                <div className="mt-4 rounded-xl border border-accent/25 bg-accent-soft/50 p-3 text-xs leading-relaxed text-ink">
                  <p className="font-semibold">
                    {siteConfig.advancePaymentPercent}% advance payment
                    required
                  </p>
                  <p className="mt-1 text-ink-soft">
                    Pay{" "}
                    <span className="font-semibold text-ink">
                      {formatPrice(estimatedAdvance)}
                    </span>{" "}
                    advance to confirm — remaining{" "}
                    <span className="font-semibold text-ink">
                      {formatPrice(estimatedBalance)}
                    </span>{" "}
                    on delivery. We&apos;ll share payment details on WhatsApp.
                  </p>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
                  Coupon codes and final delivery charges are confirmed at
                  checkout. Cash on Delivery is available across Pakistan.
                </p>

                <div className="mt-5 grid gap-2.5">
                  <Link
                    href="/checkout"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                  >
                    Proceed to Checkout
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/shop"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    Continue shopping
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
