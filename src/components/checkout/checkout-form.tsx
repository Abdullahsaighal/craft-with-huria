"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Banknote,
  ImageOff,
  Landmark,
  Loader2,
  Lock,
  MessageCircle,
  Tag,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { AppliedCoupon } from "@/lib/checkout/pricing";
import type { PlaceOrderState } from "@/lib/checkout/types";
import {
  initialCheckoutValues,
  provinceOptions,
  type CheckoutFieldErrors,
  type CheckoutFormValues,
} from "@/lib/checkout/validation";
import { formatPrice } from "@/lib/format";
import {
  ADVANCE_PAYMENT_PERCENT,
  getAdvancePaymentAmount,
  getRemainingPaymentAmount,
} from "@/lib/payments/advance";
import {
  getCartItemKey,
  type CartItem,
} from "@/lib/store/cart-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";

interface CheckoutFormProps {
  onSubmitAction: (formData: FormData) => Promise<void>;
  state: PlaceOrderState;
  isPending: boolean;
  items: CartItem[];
  count: number;
  subtotal: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  remainingForFree: number;
  progressPercent: number;
  freeDeliveryUnlocked: boolean;
  appliedCoupon: AppliedCoupon | null;
  discount: number;
  total: number;
  couponPending: boolean;
  couponError: string | null;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  orderingEnabled: boolean;
  outOfStock: boolean;
  itemsPayload: string;
}

const inputBase =
  "w-full rounded-xl border bg-sand-light/60 px-4 text-sm text-ink placeholder:text-ink-soft/60 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";

function inputClass(hasError: boolean) {
  return `${inputBase} h-11 ${
    hasError ? "border-danger/60" : "border-line"
  }`;
}

function textareaClass(hasError: boolean) {
  return `${inputBase} min-h-24 py-3 ${
    hasError ? "border-danger/60" : "border-line"
  }`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-danger">
      {message}
    </p>
  );
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-danger">
      {" "}
      *
    </span>
  );
}

export function CheckoutForm({
  onSubmitAction,
  state,
  isPending,
  items,
  count,
  subtotal,
  deliveryFee,
  freeDeliveryThreshold,
  remainingForFree,
  progressPercent,
  freeDeliveryUnlocked,
  appliedCoupon,
  discount,
  total,
  couponPending,
  couponError,
  onApplyCoupon,
  onRemoveCoupon,
  orderingEnabled,
  outOfStock,
  itemsPayload,
}: CheckoutFormProps) {
  const [form, setForm] = useState<CheckoutFormValues>(initialCheckoutValues);
  const [couponInput, setCouponInput] = useState("");
  const fieldErrors: CheckoutFieldErrors = state.fieldErrors;

  const bank = siteConfig.bankTransfer;
  const bankConfigured = Boolean(
    bank.bankName.trim() && bank.accountNumber.trim(),
  );
  const couponMinNotMet = Boolean(
    appliedCoupon && subtotal < appliedCoupon.minOrderAmount,
  );
  const advanceAmount = getAdvancePaymentAmount(total);
  const remainingAmount = getRemainingPaymentAmount(total);

  function updateField<K extends keyof CheckoutFormValues>(
    field: K,
    value: CheckoutFormValues[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleApplyCoupon() {
    if (couponPending) return;
    onApplyCoupon(couponInput);
  }

  function handleRemoveCoupon() {
    setCouponInput("");
    onRemoveCoupon();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const formData = new FormData(event.currentTarget);
    await onSubmitAction(formData);
  }

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      noValidate
      className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      <input type="hidden" name="items" value={itemsPayload} />
      <input
        type="hidden"
        name="couponCode"
        value={appliedCoupon?.code ?? ""}
      />

      <div className="min-w-0 space-y-5">
        {!orderingEnabled ? (
          <div
            role="status"
            className="flex flex-col gap-3 rounded-2xl border border-accent/30 bg-accent-soft/70 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-start gap-2 leading-relaxed">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark"
              />
              <span>
                Online ordering is currently unavailable. Please order on
                WhatsApp and we&apos;ll help you place it.
              </span>
            </p>
            <a
              href={getWhatsAppUrl(
                `Hello ${siteConfig.name}, I would like to place an order.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 text-xs font-semibold text-white transition-colors hover:bg-whatsapp-dark"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              Order on WhatsApp
            </a>
          </div>
        ) : null}

        {state.error ? (
          <div
            id="checkout-error"
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <span>{state.error}</span>
          </div>
        ) : null}

        <section
          aria-labelledby="contact-heading"
          className="rounded-3xl border border-line bg-white p-5 sm:p-6"
        >
          <h2
            id="contact-heading"
            className="font-display text-xl text-ink"
          >
            Contact details
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            We&apos;ll use these to confirm your order and delivery.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-name"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Full name
                <RequiredMark />
              </label>
              <input
                id="checkout-name"
                name="customerName"
                type="text"
                required
                autoComplete="name"
                placeholder="e.g. Ayesha Khan"
                maxLength={80}
                value={form.customerName}
                onChange={(event) =>
                  updateField("customerName", event.target.value)
                }
                aria-invalid={fieldErrors.customerName ? "true" : undefined}
                aria-describedby={
                  fieldErrors.customerName ? "checkout-name-error" : undefined
                }
                className={inputClass(Boolean(fieldErrors.customerName))}
              />
              <FieldError
                id="checkout-name-error"
                message={fieldErrors.customerName}
              />
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Phone number
                <RequiredMark />
              </label>
              <input
                id="checkout-phone"
                name="customerPhone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="e.g. 0300 1234567"
                maxLength={24}
                value={form.customerPhone}
                onChange={(event) =>
                  updateField("customerPhone", event.target.value)
                }
                aria-invalid={fieldErrors.customerPhone ? "true" : undefined}
                aria-describedby={
                  fieldErrors.customerPhone
                    ? "checkout-phone-error"
                    : undefined
                }
                className={inputClass(Boolean(fieldErrors.customerPhone))}
              />
              <FieldError
                id="checkout-phone-error"
                message={fieldErrors.customerPhone}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-email"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Email address{" "}
                <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <input
                id="checkout-email"
                name="customerEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={120}
                value={form.customerEmail}
                onChange={(event) =>
                  updateField("customerEmail", event.target.value)
                }
                aria-invalid={fieldErrors.customerEmail ? "true" : undefined}
                aria-describedby={
                  fieldErrors.customerEmail
                    ? "checkout-email-error"
                    : undefined
                }
                className={inputClass(Boolean(fieldErrors.customerEmail))}
              />
              <FieldError
                id="checkout-email-error"
                message={fieldErrors.customerEmail}
              />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="address-heading"
          className="rounded-3xl border border-line bg-white p-5 sm:p-6"
        >
          <h2
            id="address-heading"
            className="font-display text-xl text-ink"
          >
            Delivery address
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            We deliver across Pakistan. Please share a complete address so the
            rider can find you easily.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-6">
            <div className="sm:col-span-6">
              <label
                htmlFor="checkout-address1"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Street address
                <RequiredMark />
              </label>
              <input
                id="checkout-address1"
                name="addressLine1"
                type="text"
                required
                autoComplete="address-line1"
                placeholder="House number, street, area"
                maxLength={200}
                value={form.addressLine1}
                onChange={(event) =>
                  updateField("addressLine1", event.target.value)
                }
                aria-invalid={fieldErrors.addressLine1 ? "true" : undefined}
                aria-describedby={
                  fieldErrors.addressLine1
                    ? "checkout-address1-error"
                    : undefined
                }
                className={inputClass(Boolean(fieldErrors.addressLine1))}
              />
              <FieldError
                id="checkout-address1-error"
                message={fieldErrors.addressLine1}
              />
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="checkout-address2"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Apartment, building or landmark{" "}
                <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <input
                id="checkout-address2"
                name="addressLine2"
                type="text"
                autoComplete="address-line2"
                placeholder="Flat number, floor, nearby landmark"
                maxLength={200}
                value={form.addressLine2}
                onChange={(event) =>
                  updateField("addressLine2", event.target.value)
                }
                aria-invalid={fieldErrors.addressLine2 ? "true" : undefined}
                aria-describedby={
                  fieldErrors.addressLine2
                    ? "checkout-address2-error"
                    : undefined
                }
                className={inputClass(Boolean(fieldErrors.addressLine2))}
              />
              <FieldError
                id="checkout-address2-error"
                message={fieldErrors.addressLine2}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-city"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                City
                <RequiredMark />
              </label>
              <input
                id="checkout-city"
                name="city"
                type="text"
                required
                autoComplete="address-level2"
                placeholder="e.g. Lahore"
                maxLength={80}
                value={form.city}
                onChange={(event) => updateField("city", event.target.value)}
                aria-invalid={fieldErrors.city ? "true" : undefined}
                aria-describedby={
                  fieldErrors.city ? "checkout-city-error" : undefined
                }
                className={inputClass(Boolean(fieldErrors.city))}
              />
              <FieldError
                id="checkout-city-error"
                message={fieldErrors.city}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-province"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Province{" "}
                <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <select
                id="checkout-province"
                name="province"
                autoComplete="address-level1"
                value={form.province}
                onChange={(event) => updateField("province", event.target.value)}
                aria-invalid={fieldErrors.province ? "true" : undefined}
                aria-describedby={
                  fieldErrors.province
                    ? "checkout-province-error"
                    : undefined
                }
                className={inputClass(Boolean(fieldErrors.province))}
              >
                <option value="">Select province</option>
                {provinceOptions.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
              <FieldError
                id="checkout-province-error"
                message={fieldErrors.province}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-postal-code"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Postal code{" "}
                <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <input
                id="checkout-postal-code"
                name="postalCode"
                type="text"
                autoComplete="postal-code"
                placeholder="e.g. 54000"
                maxLength={20}
                value={form.postalCode}
                onChange={(event) =>
                  updateField("postalCode", event.target.value)
                }
                aria-invalid={fieldErrors.postalCode ? "true" : undefined}
                aria-describedby={
                  fieldErrors.postalCode
                    ? "checkout-postal-code-error"
                    : undefined
                }
                className={inputClass(Boolean(fieldErrors.postalCode))}
              />
              <FieldError
                id="checkout-postal-code-error"
                message={fieldErrors.postalCode}
              />
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="checkout-notes"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Order notes{" "}
                <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <textarea
                id="checkout-notes"
                name="notes"
                rows={3}
                maxLength={500}
                placeholder="Delivery instructions, preferred delivery time, gift note..."
                value={form.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                aria-invalid={fieldErrors.notes ? "true" : undefined}
                aria-describedby={
                  fieldErrors.notes ? "checkout-notes-error" : undefined
                }
                className={textareaClass(Boolean(fieldErrors.notes))}
              />
              <FieldError
                id="checkout-notes-error"
                message={fieldErrors.notes}
              />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="payment-heading"
          className="rounded-3xl border border-line bg-white p-5 sm:p-6"
        >
          <h2
            id="payment-heading"
            className="font-display text-xl text-ink"
          >
            Payment method
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            A {ADVANCE_PAYMENT_PERCENT}% advance payment is required to confirm
            every order. Our team shares Easypaisa, JazzCash or bank transfer
            details on WhatsApp.
          </p>

          <div
            role="radiogroup"
            aria-labelledby="payment-heading"
            aria-describedby={
              fieldErrors.paymentMethod ? "checkout-payment-error" : undefined
            }
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                form.paymentMethod === "cod"
                  ? "border-brand bg-brand-soft/40"
                  : "border-line bg-sand-light/60 hover:border-brand/40"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={form.paymentMethod === "cod"}
                onChange={() => updateField("paymentMethod", "cod")}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
              />
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Banknote
                    aria-hidden="true"
                    className="h-4 w-4 text-brand"
                  />
                  Cash on Delivery
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                  Pay {ADVANCE_PAYMENT_PERCENT}% advance to confirm, then the
                  rest in cash at your door.
                </span>
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                form.paymentMethod === "bank_transfer"
                  ? "border-brand bg-brand-soft/40"
                  : "border-line bg-sand-light/60 hover:border-brand/40"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="bank_transfer"
                checked={form.paymentMethod === "bank_transfer"}
                onChange={() => updateField("paymentMethod", "bank_transfer")}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
              />
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Landmark
                    aria-hidden="true"
                    className="h-4 w-4 text-brand"
                  />
                  Bank Transfer
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                  Send the {ADVANCE_PAYMENT_PERCENT}% advance by bank transfer;
                  remaining on delivery.
                </span>
              </span>
            </label>
          </div>
          <FieldError
            id="checkout-payment-error"
            message={fieldErrors.paymentMethod}
          />

          <div className="mt-4 rounded-2xl border border-accent/25 bg-accent-soft/50 p-4 text-xs leading-relaxed text-ink">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Wallet
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-accent-dark"
              />
              {ADVANCE_PAYMENT_PERCENT}% advance payment required
            </p>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-white/75 p-3">
                <dt className="text-[11px] text-ink-soft">
                  Advance to pay now
                </dt>
                <dd className="mt-0.5 font-display text-xl text-ink">
                  {formatPrice(advanceAmount)}
                </dd>
              </div>
              <div className="rounded-xl bg-white/75 p-3">
                <dt className="text-[11px] text-ink-soft">
                  {form.paymentMethod === "cod"
                    ? "Balance on delivery"
                    : "Balance after advance"}
                </dt>
                <dd className="mt-0.5 font-display text-xl text-ink">
                  {formatPrice(remainingAmount)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-ink-soft">
              Send the advance payment receipt on WhatsApp with your order
              number. Our team will share Easypaisa, JazzCash or bank transfer
              details on WhatsApp and confirm your order once the advance is
              received.{" "}
              {form.paymentMethod === "cod"
                ? `The remaining ${formatPrice(remainingAmount)} is paid in cash when your order arrives.`
                : `The remaining ${formatPrice(remainingAmount)} can be paid on delivery or by bank transfer.`}
            </p>
            {form.paymentMethod === "bank_transfer" && bankConfigured ? (
              <dl className="mt-3 grid gap-2 rounded-xl border border-accent/20 bg-white/75 p-3 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-ink-soft">Bank</dt>
                  <dd className="font-semibold">{bank.bankName}</dd>
                </div>
                {bank.accountTitle ? (
                  <div>
                    <dt className="text-[11px] text-ink-soft">Account title</dt>
                    <dd className="font-semibold">{bank.accountTitle}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-[11px] text-ink-soft">Account number</dt>
                  <dd className="break-all font-mono font-semibold">
                    {bank.accountNumber}
                  </dd>
                </div>
                {bank.iban ? (
                  <div>
                    <dt className="text-[11px] text-ink-soft">IBAN</dt>
                    <dd className="break-all font-mono font-semibold">
                      {bank.iban}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </div>
        </section>
      </div>

      <aside
        aria-label="Order summary"
        className="rounded-3xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl text-ink">Order summary</h2>
          <Link
            href="/cart"
            className="text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-accent-dark hover:underline"
          >
            Edit cart
          </Link>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          {count} {count === 1 ? "item" : "items"} in your order
        </p>

        <ul className="mt-4 max-h-64 list-none space-y-3 overflow-y-auto pr-1">
          {items.map((item) => {
            const key = getCartItemKey(item.productId, item.color, item.size);
            const variant = [item.color, item.size].filter(Boolean).join(", ");

            return (
              <li key={key} className="flex items-center gap-3">
                <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt || item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-ink-soft">
                      <ImageOff aria-hidden="true" className="h-4 w-4" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-semibold leading-snug text-ink">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    {variant ? `${variant}, ` : ""}Qty {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 text-xs font-semibold text-ink">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 border-t border-line pt-4">
          <div className="flex items-center gap-2">
            <Tag aria-hidden="true" className="h-4 w-4 text-brand" />
            <h3 className="text-sm font-semibold text-ink">Coupon code</h3>
          </div>

          {appliedCoupon ? (
            <div className="mt-2 rounded-xl border border-success/25 bg-success/5 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-success">
                    {appliedCoupon.code}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
                    {appliedCoupon.description || "Discount applied"}
                  </p>
                  {discount > 0 ? (
                    <p className="mt-1 text-xs font-semibold text-success">
                      You save {formatPrice(discount)}
                    </p>
                  ) : couponMinNotMet ? (
                    <p className="mt-1 text-[11px] font-medium text-accent-dark">
                      Add{" "}
                      {formatPrice(
                        Math.max(0, appliedCoupon.minOrderAmount - subtotal),
                      )}{" "}
                      more to use this coupon.
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  aria-label={`Remove coupon ${appliedCoupon.code}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2">
              <div className="flex gap-2">
                <label htmlFor="checkout-coupon" className="sr-only">
                  Coupon code
                </label>
                <input
                  id="checkout-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(event) =>
                    setCouponInput(event.target.value.toUpperCase())
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleApplyCoupon();
                    }
                  }}
                  placeholder="Enter code"
                  autoComplete="off"
                  maxLength={40}
                  aria-invalid={couponError ? "true" : undefined}
                  aria-describedby={
                    couponError ? "checkout-coupon-error" : undefined
                  }
                  className={`${inputClass(Boolean(couponError))} h-10 flex-1 uppercase`}
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponPending || !couponInput.trim()}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-brand/30 bg-white px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {couponPending ? (
                    <Loader2
                      aria-hidden="true"
                      className="h-3.5 w-3.5 animate-spin"
                    />
                  ) : null}
                  Apply
                </button>
              </div>
              {couponError ? (
                <p
                  id="checkout-coupon-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-danger"
                >
                  {couponError}
                </p>
              ) : null}
            </div>
          )}
        </div>

        <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="font-semibold text-ink">
              {formatPrice(subtotal)}
            </dd>
          </div>
          {appliedCoupon && discount > 0 ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-soft">
                Discount ({appliedCoupon.code})
              </dt>
              <dd className="font-semibold text-success">
                -{formatPrice(discount)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-soft">Delivery</dt>
            <dd className="font-semibold text-ink">
              {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}
            </dd>
          </div>
        </dl>

        {freeDeliveryThreshold > 0 ? (
          freeDeliveryUnlocked ? (
            <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-brand-soft p-3 text-xs font-medium text-brand">
              <Truck aria-hidden="true" className="h-4 w-4" />
              You&apos;ve unlocked free delivery!
            </p>
          ) : (
            <div className="mt-3 rounded-xl bg-sand/70 p-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <Truck aria-hidden="true" className="h-4 w-4 text-brand" />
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
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="font-display text-2xl text-ink">
            {formatPrice(total)}
          </span>
        </div>

        <div className="mt-3 rounded-2xl border border-accent/25 bg-accent-soft/50 p-3 text-xs text-ink">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-soft">
              Advance ({ADVANCE_PAYMENT_PERCENT}%)
            </span>
            <span className="font-semibold">{formatPrice(advanceAmount)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <span className="text-ink-soft">
              {form.paymentMethod === "cod"
                ? "Balance on delivery"
                : "Balance after advance"}
            </span>
            <span className="font-semibold">{formatPrice(remainingAmount)}</span>
          </div>
        </div>

        {outOfStock ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-danger/20 bg-danger/5 p-3 text-xs font-medium leading-relaxed text-danger"
          >
            Some items in your cart are out of stock. Please{" "}
            <Link href="/cart" className="underline underline-offset-2">
              update your cart
            </Link>{" "}
            before placing the order.
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isPending || outOfStock}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Placing Order...
            </>
          ) : (
            <>
              <Lock aria-hidden="true" className="h-4 w-4" />
              Place Order
            </>
          )}
        </button>
        <p className="mt-2 text-center text-[11px] leading-relaxed text-ink-soft">
          Final prices, delivery charges and discounts are verified on our
          server. No card payment is taken on this page — pay the{" "}
          {ADVANCE_PAYMENT_PERCENT}% advance via WhatsApp after placing your
          order.
        </p>

        <a
          href={getWhatsAppUrl(
            `Hello ${siteConfig.name}, I need help with my checkout.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-whatsapp-dark transition-colors hover:text-whatsapp"
        >
          <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
          Need help? Chat on WhatsApp
        </a>
      </aside>
    </form>
  );
}
