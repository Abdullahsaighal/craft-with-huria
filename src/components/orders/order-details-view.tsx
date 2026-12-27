"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
  XCircle,
} from "lucide-react";
import { OrderItemsList } from "@/components/orders/order-items-list";
import { OrderPaymentPanel } from "@/components/orders/order-payment-panel";
import { formatPrice } from "@/lib/format";
import {
  ADVANCE_PAYMENT_PERCENT,
  getAdvancePaymentAmount,
  getRemainingPaymentAmount,
} from "@/lib/payments/advance";
import {
  formatOrderDate,
  getOrderProgressIndex,
  orderProgressSteps,
  orderStatusHeadlines,
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
} from "@/lib/orders/display";
import type { OrderDetails, OrderStatus } from "@/types/orders";

interface OrderDetailsViewProps {
  order: OrderDetails;
  variant: "confirmation" | "tracking";
}

const badgeBase =
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold";

function statusBadgeClass(status: OrderStatus): string {
  if (status === "delivered") return "bg-success/10 text-success";
  if (status === "cancelled") return "bg-danger/10 text-danger";
  if (status === "shipped") return "bg-brand-soft text-brand";
  return "bg-accent-soft text-accent-dark";
}

export function OrderDetailsView({ order, variant }: OrderDetailsViewProps) {
  const [copied, setCopied] = useState(false);
  const isConfirmation = variant === "confirmation";
  const isCancelled = order.orderStatus === "cancelled";
  const currentIndex = getOrderProgressIndex(order.orderStatus);
  const addressLine = [order.city, order.province, order.postalCode]
    .filter(Boolean)
    .join(", ");
  const placedDate = formatOrderDate(order.createdAt);
  const trackHref = `/track-order?order=${encodeURIComponent(order.orderNumber)}`;
  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const statusLabel = orderStatusLabels[order.orderStatus];
  const paymentStatusLabel = paymentStatusLabels[order.paymentStatus];
  const paymentMethodLabel = paymentMethodLabels[order.paymentMethod];
  const advanceAmount = getAdvancePaymentAmount(order.total);
  const remainingAmount = getRemainingPaymentAmount(order.total);
  const showAdvanceSummary =
    !isCancelled &&
    (order.paymentStatus === "pending" || order.paymentStatus === "failed");
  const headline = isConfirmation
    ? isCancelled
      ? "This order was cancelled"
      : "Thank you for your order!"
    : orderStatusHeadlines[order.orderStatus];
  const intro = isConfirmation
    ? isCancelled
      ? "This order has been cancelled. Please contact us on WhatsApp if you have any questions."
      : order.paymentStatus === "paid"
        ? `Hi ${order.customerName}, your order has been placed successfully and your payment is confirmed. Our team will contact you on ${order.customerPhone} about delivery.`
        : `Hi ${order.customerName}, your order has been placed successfully. A ${ADVANCE_PAYMENT_PERCENT}% advance of ${formatPrice(advanceAmount)} is required to confirm it — our team will share payment details on WhatsApp at ${order.customerPhone}. The remaining ${formatPrice(remainingAmount)} is paid on delivery.`
    : "Here are the latest details for your order. We update this page as your parcel moves.";
  const paymentStatusClass =
    order.paymentStatus === "paid"
      ? "text-success"
      : order.paymentStatus === "failed"
        ? "text-danger"
        : order.paymentStatus === "pending"
          ? "text-accent-dark"
          : "text-ink";

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopyOrderNumber() {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="rounded-3xl border border-line bg-white p-6 text-center shadow-card sm:p-10">
        <span
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
            isCancelled
              ? "bg-danger/10 text-danger"
              : isConfirmation
                ? "bg-success/10 text-success"
                : "bg-brand-soft text-brand"
          }`}
        >
          {isConfirmation ? (
            isCancelled ? (
              <XCircle aria-hidden="true" className="h-8 w-8" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="h-8 w-8" />
            )
          ) : (
            <Package aria-hidden="true" className="h-8 w-8" />
          )}
        </span>

        <h2 className="mt-5 font-display text-2xl text-ink sm:text-3xl">
          {headline}
        </h2>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className={`${badgeBase} ${statusBadgeClass(order.orderStatus)}`}>
            {statusLabel}
          </span>
        </div>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
          {intro}
        </p>

        <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-line bg-sand-light px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Order number
          </span>
          <span className="font-mono text-base font-semibold tracking-wide text-ink">
            {order.orderNumber}
          </span>
          <button
            type="button"
            onClick={handleCopyOrderNumber}
            aria-label={
              copied ? "Order number copied" : "Copy order number"
            }
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
          >
            {copied ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-success" />
            ) : (
              <Copy aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink-soft">
          {isConfirmation
            ? "Please keep this order number safe. You will need it to track this order."
            : placedDate
              ? `Placed on ${placedDate}`
              : "Keep this order number safe for any questions about your order."}
        </p>
      </section>

      <section
        aria-labelledby="order-progress-heading"
        className="rounded-3xl border border-line bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="order-progress-heading"
            className="font-display text-xl text-ink"
          >
            Order progress
          </h3>
          {placedDate ? (
            <p className="text-xs text-ink-soft">Placed on {placedDate}</p>
          ) : null}
        </div>

        {isCancelled ? (
          <div
            role="status"
            className="mt-4 flex items-start gap-3 rounded-2xl border border-danger/20 bg-danger/5 p-4 text-sm leading-relaxed text-ink"
          >
            <XCircle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-danger"
            />
            <div>
              <p className="font-semibold text-danger">
                This order was cancelled
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                No further action is needed. If you have any questions or need
                help placing a new order, message us on WhatsApp.
              </p>
            </div>
          </div>
        ) : (
          <ol className="mt-5">
            {orderProgressSteps.map((step, index) => {
              const isComplete = index < currentIndex;
              const isCurrent = index === currentIndex;
              const isLast = index === orderProgressSteps.length - 1;

              return (
                <li
                  key={step.status}
                  aria-current={isCurrent ? "step" : undefined}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${
                        isComplete ? "bg-brand" : "bg-line"
                      }`}
                    />
                  ) : null}
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                      isComplete
                        ? "border-brand bg-brand text-white"
                        : isCurrent
                          ? "border-brand bg-brand text-white ring-4 ring-brand/15"
                          : "border-line bg-white text-ink-soft"
                    }`}
                  >
                    {isComplete ? (
                      <Check aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          isCurrent ? "bg-white" : "bg-ink-soft/30"
                        }`}
                      />
                    )}
                  </span>
                  <div className="min-w-0 pt-1">
                    <p
                      className={`text-sm font-semibold ${
                        isCurrent
                          ? "text-brand"
                          : isComplete
                            ? "text-ink"
                            : "text-ink-soft"
                      }`}
                    >
                      {step.label}
                      {isCurrent ? (
                        <span className="sr-only"> (current step)</span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section
          aria-labelledby="order-items-heading"
          className="rounded-3xl border border-line bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="order-items-heading"
              className="font-display text-xl text-ink"
            >
              Items in your order
            </h3>
            <p className="text-xs text-ink-soft">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
          <div className="mt-4">
            <OrderItemsList items={order.items} />
          </div>
        </section>

        <section
          aria-labelledby="order-summary-heading"
          className="rounded-3xl border border-line bg-white p-5 sm:p-6"
        >
          <h3
            id="order-summary-heading"
            className="font-display text-xl text-ink"
          >
            Order summary
          </h3>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="font-semibold text-ink">
                {formatPrice(order.subtotal)}
              </dd>
            </div>
            {order.discountAmount > 0 ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">
                  Discount
                  {order.couponCode ? ` (${order.couponCode})` : ""}
                </dt>
                <dd className="font-semibold text-success">
                  -{formatPrice(order.discountAmount)}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="font-semibold text-ink">
                {order.deliveryFee === 0
                  ? "Free"
                  : formatPrice(order.deliveryFee)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm font-semibold text-ink">Total</span>
            <span className="font-display text-2xl text-ink">
              {formatPrice(order.total)}
            </span>
          </div>

          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Payment method</dt>
              <dd className="text-right font-medium text-ink">
                {paymentMethodLabel}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">Payment status</dt>
              <dd className={`text-right font-semibold ${paymentStatusClass}`}>
                {paymentStatusLabel}
              </dd>
            </div>
          </dl>

          {showAdvanceSummary ? (
            <div className="mt-4 rounded-2xl border border-accent/25 bg-accent-soft/50 p-3 text-xs text-ink">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">
                  Advance ({ADVANCE_PAYMENT_PERCENT}%)
                </span>
                <span className="font-semibold">
                  {formatPrice(advanceAmount)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-3">
                <span className="text-ink-soft">
                  {order.paymentMethod === "cod"
                    ? "Balance on delivery"
                    : "Balance after advance"}
                </span>
                <span className="font-semibold">
                  {formatPrice(remainingAmount)}
                </span>
              </div>
            </div>
          ) : null}

          <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
            All amounts are in PKR.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="order-delivery-heading"
        className="rounded-3xl border border-line bg-white p-5 sm:p-6"
      >
        <h3
          id="order-delivery-heading"
          className="font-display text-xl text-ink"
        >
          Delivery details
        </h3>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <User aria-hidden="true" className="h-3.5 w-3.5" />
              Customer
            </p>
            <div className="mt-2 space-y-1 text-sm leading-relaxed text-ink">
              <p className="font-semibold">{order.customerName}</p>
              <p className="flex items-start gap-1.5 text-ink-soft">
                <Phone
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                />
                <span>{order.customerPhone}</span>
              </p>
              {order.customerEmail ? (
                <p className="flex items-start gap-1.5 break-all text-ink-soft">
                  <Mail
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  />
                  <span>{order.customerEmail}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
              Shipping address
            </p>
            <address className="mt-2 space-y-0.5 text-sm not-italic leading-relaxed text-ink">
              <p>{order.customerName}</p>
              <p>{order.addressLine1}</p>
              {order.addressLine2 ? <p>{order.addressLine2}</p> : null}
              {addressLine ? <p>{addressLine}</p> : null}
              <p>{order.country}</p>
            </address>
          </div>
        </div>

        {order.notes ? (
          <p className="mt-4 rounded-xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">Order note:</span>{" "}
            {order.notes}
          </p>
        ) : null}
      </section>

      <OrderPaymentPanel order={order} />

      <div className="flex flex-col items-center justify-center gap-3 pt-2 text-center sm:flex-row sm:flex-wrap">
        {isConfirmation ? (
          <Link
            href={trackHref}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:w-auto"
          >
            <Package aria-hidden="true" className="h-4 w-4" />
            Track this order
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            href="/shop"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:w-auto"
          >
            <ShoppingBag aria-hidden="true" className="h-4 w-4" />
            Continue shopping
          </Link>
        )}

        {isConfirmation ? (
          <Link
            href="/shop"
            className="inline-flex h-12 w-full items-center justify-center rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand sm:w-auto"
          >
            Continue shopping
          </Link>
        ) : null}

        <Link
          href="/"
          className="inline-flex h-12 w-full items-center justify-center rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand sm:w-auto"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
