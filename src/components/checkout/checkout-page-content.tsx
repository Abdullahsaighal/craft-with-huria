"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { CheckoutSkeleton } from "@/components/checkout/checkout-skeleton";
import { siteConfig } from "@/config/site";
import { applyCouponAction, placeOrderAction } from "@/app/(store)/checkout/actions";
import {
  calculateCouponDiscount,
  calculateDeliveryFee,
  type AppliedCoupon,
} from "@/lib/checkout/pricing";
import type { PlaceOrderState } from "@/lib/checkout/types";
import {
  clearCart,
  closeCart,
  getCartCount,
  getCartSubtotal,
  useCart,
} from "@/lib/store/cart-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";

interface CheckoutPageContentProps {
  settings: {
    deliveryFee: number;
    freeDeliveryThreshold: number;
  };
  orderingEnabled: boolean;
}

const initialOrderState: PlaceOrderState = {
  error: null,
  fieldErrors: {},
  success: null,
};

export function CheckoutPageContent({
  settings,
  orderingEnabled,
}: CheckoutPageContentProps) {
  const { items, hydrated } = useCart();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<PlaceOrderState>(initialOrderState);
  const [isPending, setIsPending] = useState(false);
  const [redirectingTo, setRedirectingTo] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
    null,
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponPending, setCouponPending] = useState(false);

  const count = getCartCount(items);
  const subtotal = getCartSubtotal(items);
  const deliveryFee = calculateDeliveryFee(
    subtotal,
    settings.deliveryFee,
    settings.freeDeliveryThreshold,
  );
  const discount = appliedCoupon
    ? Math.min(calculateCouponDiscount(appliedCoupon, subtotal), subtotal)
    : 0;
  const total = Math.max(subtotal - discount, 0) + deliveryFee;
  const threshold = Math.max(0, settings.freeDeliveryThreshold);
  const freeDeliveryUnlocked =
    threshold > 0 ? subtotal >= threshold : subtotal > 0;
  const remainingForFree =
    threshold > 0 ? Math.max(0, threshold - subtotal) : 0;
  const progressPercent =
    threshold > 0
      ? Math.min(100, Math.round((subtotal / threshold) * 100))
      : 100;
  const outOfStock = items.some((item) => item.stock <= 0);
  const itemsPayload = JSON.stringify(
    items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    })),
  );

  async function handleApplyCoupon(code: string) {
    const trimmed = code.trim();
    if (!trimmed) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    setCouponPending(true);
    setCouponError(null);

    try {
      const result = await applyCouponAction(trimmed, subtotal);
      if (result.ok) {
        setAppliedCoupon(result.coupon);
        setCouponError(null);
      } else {
        setAppliedCoupon(null);
        setCouponError(result.error);
      }
    } catch {
      setAppliedCoupon(null);
      setCouponError(
        "We could not check this coupon right now. Please try again.",
      );
    } finally {
      setCouponPending(false);
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponError(null);
  }

  async function handlePlaceOrder(formData: FormData) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsPending(true);
    let navigating = false;

    try {
      const result = await placeOrderAction(state, formData);

      if (result.success) {
        const placed = result.success;
        const params = new URLSearchParams({ order: placed.orderNumber });
        let destination = `/track-order?order=${encodeURIComponent(placed.orderNumber)}`;

        if (placed.confirmationToken) {
          params.set("token", placed.confirmationToken);
          destination = `/order-confirmation?${params.toString()}`;
        }

        navigating = true;
        clearCart();
        closeCart();
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
        setRedirectingTo(destination);
        router.push(destination);
        return;
      }

      setState(result);
    } catch {
      setState({
        error:
          "We could not place your order right now. Please try again or order on WhatsApp.",
        fieldErrors: {},
        success: null,
      });
    } finally {
      submittingRef.current = false;
      if (!navigating) setIsPending(false);
    }
  }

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
            <Link
              href="/cart"
              className="transition-colors hover:text-brand"
            >
              Cart
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            <span aria-current="page" className="text-ink">
              Checkout
            </span>
          </nav>
          <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Complete your order as a guest. A 50% advance payment is required
            to confirm every order; pay the rest on delivery. We&apos;ll share
            payment details on WhatsApp.
          </p>
        </div>
      </section>

      <section className="bg-sand-light/70 py-8 sm:py-10">
        <div className="container-page">
          {redirectingTo ? (
            <div
              role="status"
              aria-live="polite"
              className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-line bg-white px-6 py-12 text-center shadow-card sm:py-16"
            >
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckCircle2 aria-hidden="true" className="h-8 w-8" />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white">
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin text-brand"
                  />
                </span>
              </span>
              <h2 className="mt-5 font-display text-2xl text-ink">
                Order placed!
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Opening your order confirmation. Please wait a moment...
              </p>
              <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                If nothing happens,{" "}
                <Link
                  href={redirectingTo}
                  className="font-semibold text-brand underline underline-offset-2 hover:text-brand-dark"
                >
                  view your order details
                </Link>
                .
              </p>
            </div>
          ) : !hydrated ? (
            <CheckoutSkeleton />
          ) : items.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
                <ShoppingBag aria-hidden="true" className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-display text-2xl text-ink">
                Your cart is empty
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Add something to your cart before checking out. We&apos;ll keep
                it saved for you.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  Browse products
                </Link>
                <a
                  href={getWhatsAppUrl(
                    `Hello ${siteConfig.name}, I need help placing an order.`,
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
            <CheckoutForm
              onSubmitAction={handlePlaceOrder}
              state={state}
              isPending={isPending}
              items={items}
              count={count}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              freeDeliveryThreshold={threshold}
              remainingForFree={remainingForFree}
              progressPercent={progressPercent}
              freeDeliveryUnlocked={freeDeliveryUnlocked}
              appliedCoupon={appliedCoupon}
              discount={discount}
              total={total}
              couponPending={couponPending}
              couponError={couponError}
              onApplyCoupon={(code) => {
                void handleApplyCoupon(code);
              }}
              onRemoveCoupon={handleRemoveCoupon}
              orderingEnabled={orderingEnabled}
              outOfStock={outOfStock}
              itemsPayload={itemsPayload}
            />
          )}
        </div>
      </section>
    </div>
  );
}
