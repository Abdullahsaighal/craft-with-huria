"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ImageOff,
  MessageCircle,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { siteConfig } from "@/config/site";
import { trapTabKey } from "@/lib/a11y/focus";
import { formatPrice } from "@/lib/format";
import { getAdvancePaymentAmount } from "@/lib/payments/advance";
import {
  clearLastAdded,
  closeCart,
  getCartCount,
  getCartItemKey,
  getCartSubtotal,
  removeFromCart,
  updateCartQuantity,
  useCart,
} from "@/lib/store/cart-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function CartDrawer({
  deliveryFee,
  freeDeliveryThreshold,
}: {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}) {
  const { items, isOpen, lastAddedKey } = useCart();
  const reduceMotion = useReducedMotion();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const subtotal = getCartSubtotal(items);
  const count = getCartCount(items);
  const freeOnAll = freeDeliveryThreshold <= 0 || deliveryFee <= 0;
  const threshold = freeOnAll
    ? 0
    : Math.max(0, freeDeliveryThreshold);
  const freeDeliveryUnlocked =
    threshold > 0 ? subtotal >= threshold : subtotal > 0;
  const remainingForFree =
    threshold > 0 ? Math.max(0, threshold - subtotal) : 0;
  const progressPercent =
    threshold > 0
      ? Math.min(100, Math.round((subtotal / threshold) * 100))
      : 100;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
        return;
      }
      trapTabKey(event, drawerRef.current);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!lastAddedKey) return;
    const timer = window.setTimeout(() => clearLastAdded(), 2800);
    return () => window.clearTimeout(timer);
  }, [lastAddedKey]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-[80]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.2 }}
        >
          <button
            type="button"
            aria-label="Close cart"
            onClick={closeCart}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/50 backdrop-blur-[2px]"
          />

          <motion.aside
            ref={drawerRef}
            id="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-sand-light shadow-2xl"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              duration: reduceMotion ? 0.15 : 0.32,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-xl text-ink">Your cart</h2>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {count === 0
                    ? "No items yet"
                    : `${count} ${count === 1 ? "item" : "items"}`}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <ShoppingBag aria-hidden="true" className="h-7 w-7" />
                </span>
                <h3 className="mt-5 font-display text-2xl text-ink">
                  Your cart is empty
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-soft">
                  Explore our collection and add something you love — we&apos;ll
                  keep it here for you.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                  >
                    Browse products
                  </Link>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    Continue shopping
                  </button>
                </div>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const key = getCartItemKey(
                        item.productId,
                        item.color,
                        item.size,
                      );
                      const isNew = lastAddedKey === key;
                      const variantLabel = [item.color, item.size]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <motion.li
                          key={key}
                          layout={!reduceMotion}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.2,
                          }}
                          className={`flex gap-3 rounded-2xl border p-3 transition-colors duration-500 ${
                            isNew
                              ? "border-accent/40 bg-accent-soft/60"
                              : "border-line bg-white"
                          }`}
                        >
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-sand"
                          >
                            {item.imageUrl ? (
                              <Image
                                src={item.imageUrl}
                                alt={item.imageAlt || item.name}
                                fill
                                sizes="80px"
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

                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link
                                  href={`/product/${item.slug}`}
                                  onClick={closeCart}
                                  className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors hover:text-brand"
                                >
                                  {item.name}
                                </Link>
                                <p className="mt-0.5 text-xs text-ink-soft">
                                  {variantLabel || item.categoryName}
                                </p>
                                {isNew ? (
                                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-accent-dark">
                                    <Check
                                      aria-hidden="true"
                                      className="h-3 w-3"
                                    />
                                    Added to cart
                                  </p>
                                ) : null}
                              </div>
                              <p className="shrink-0 text-sm font-semibold text-ink">
                                {formatPrice(item.price * item.quantity)}
                              </p>
                            </div>

                            {item.stock <= 0 ? (
                              <p className="mt-1.5 text-[11px] font-medium text-danger">
                                Out of stock — please remove this item.
                              </p>
                            ) : item.quantity >= item.stock ? (
                              <p className="mt-1.5 text-[11px] font-medium text-accent-dark">
                                Only {item.stock} available.
                              </p>
                            ) : null}

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <QuantityStepper
                                quantity={item.quantity}
                                max={Math.max(1, item.stock)}
                                onChange={(quantity) =>
                                  updateCartQuantity(key, quantity)
                                }
                                label={item.name}
                                disabled={item.stock <= 0}
                              />
                              <button
                                type="button"
                                onClick={() => removeFromCart(key)}
                                aria-label={`Remove ${item.name} from cart`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
                              >
                                <Trash2
                                  aria-hidden="true"
                                  className="h-4 w-4"
                                />
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                <div className="border-t border-line bg-white px-5 py-4">
                  {freeOnAll ? (
                    <p className="flex items-center gap-1.5 rounded-xl bg-brand-soft p-3 text-xs font-medium text-brand">
                      <Truck aria-hidden="true" className="h-4 w-4" />
                      Free delivery on every order!
                    </p>
                  ) : freeDeliveryUnlocked ? (
                    <p className="flex items-center gap-1.5 rounded-xl bg-brand-soft p-3 text-xs font-medium text-brand">
                      <Truck aria-hidden="true" className="h-4 w-4" />
                      You&apos;ve unlocked free delivery!
                    </p>
                  ) : (
                    <div className="rounded-xl bg-sand/70 p-3">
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
                  )}

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-ink-soft">Subtotal</span>
                    <span className="text-base font-semibold text-ink">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
                    Delivery fee and coupons are calculated at checkout.{" "}
                    {siteConfig.advancePaymentPercent}% advance (approx.{" "}
                    {formatPrice(getAdvancePaymentAmount(subtotal))}) is
                    required to confirm your order.
                  </p>

                  <div className="mt-4 grid gap-2.5">
                    <Link
                      href="/checkout"
                      onClick={closeCart}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                    >
                      Proceed to Checkout
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href="/cart"
                        onClick={closeCart}
                        className="text-xs font-semibold text-ink underline-offset-4 transition-colors hover:text-brand hover:underline"
                      >
                        View full cart
                      </Link>
                      <a
                        href={getWhatsAppUrl(
                          `Hello ${siteConfig.name}, I have a question about my cart.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-whatsapp-dark transition-colors hover:text-whatsapp"
                      >
                        <MessageCircle
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                        Ask on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
