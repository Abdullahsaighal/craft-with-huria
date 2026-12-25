"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { isNextRedirectError } from "@/lib/admin/redirect";
import {
  createCouponAction,
  updateCouponAction,
} from "@/app/admin/(dashboard)/coupons/actions";
import type { AdminActionState, CouponFormInput } from "@/types/admin";
import {
  adminCardClass,
  adminHelpClass,
  adminInputClass,
  adminLabelClass,
  adminPrimaryButton,
  adminSecondaryButton,
  adminSelectClass,
  adminTextareaClass,
} from "./form-styles";
import { FieldError, FormAlert } from "./form-feedback";

interface CouponFormProps {
  mode: "create" | "edit";
  couponId?: string;
  initialValues: CouponFormInput;
  usedCount?: number;
}

export function CouponForm({
  mode,
  couponId,
  initialValues,
  usedCount = 0,
}: CouponFormProps) {
  const [values, setValues] = useState<CouponFormInput>(initialValues);
  const [state, setState] = useState<AdminActionState>({
    status: "idle",
    message: "",
    fieldErrors: {},
  });
  const [pending, setPending] = useState(false);

  const errors = state.fieldErrors;

  function update<K extends keyof CouponFormInput>(
    key: K,
    value: CouponFormInput[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setState((previous) => {
      if (!previous.fieldErrors[key as string]) {
        return previous.status === "success"
          ? { ...previous, status: "idle", message: "" }
          : previous;
      }
      const nextErrors = { ...previous.fieldErrors };
      delete nextErrors[key as string];
      return { ...previous, fieldErrors: nextErrors };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setState({ status: "idle", message: "", fieldErrors: {} });

    try {
      const result =
        mode === "create"
          ? await createCouponAction(values)
          : await updateCouponAction(couponId ?? "", values);

      if (result) setState(result);
    } catch (error) {
      if (!isNextRedirectError(error)) {
        setState({
          status: "error",
          message: "Something went wrong. Please try again.",
          fieldErrors: {},
        });
      }
    } finally {
      setPending(false);
    }
  }

  const isPercentage = values.discountType === "percentage";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert state={state} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Coupon code &amp; description
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              Customers enter this code at checkout to get the discount.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="coupon-code" className={adminLabelClass}>
                  Coupon code <span className="text-danger">*</span>
                </label>
                <input
                  id="coupon-code"
                  type="text"
                  value={values.code}
                  onChange={(event) =>
                    update("code", event.target.value.toUpperCase())
                  }
                  placeholder="EID20"
                  maxLength={40}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={errors.code ? "true" : undefined}
                  aria-describedby={
                    errors.code ? "coupon-code-error" : "coupon-code-help"
                  }
                  className={`${adminInputClass(Boolean(errors.code))} font-mono uppercase tracking-wide`}
                />
                <FieldError id="coupon-code-error" message={errors.code} />
                <p id="coupon-code-help" className={adminHelpClass}>
                  3–40 characters: uppercase letters, numbers and hyphens only.
                  Codes are saved in uppercase.
                </p>
              </div>

              <div>
                <label htmlFor="coupon-description" className={adminLabelClass}>
                  Description
                </label>
                <textarea
                  id="coupon-description"
                  rows={2}
                  value={values.description}
                  onChange={(event) =>
                    update("description", event.target.value)
                  }
                  placeholder="Internal note shown in the admin panel, e.g. Eid sale 20% off"
                  maxLength={200}
                  aria-invalid={errors.description ? "true" : undefined}
                  aria-describedby={
                    errors.description
                      ? "coupon-description-error"
                      : "coupon-description-help"
                  }
                  className={adminTextareaClass(Boolean(errors.description))}
                />
                <div className="flex items-start justify-between gap-3">
                  <FieldError
                    id="coupon-description-error"
                    message={errors.description}
                  />
                  <p
                    id="coupon-description-help"
                    className="mt-1.5 shrink-0 text-xs text-ink-soft"
                  >
                    {values.description.length} / 200
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">Discount rules</h2>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="coupon-discount-type" className={adminLabelClass}>
                    Discount type
                  </label>
                  <select
                    id="coupon-discount-type"
                    value={values.discountType}
                    onChange={(event) => {
                      const nextType =
                        event.target.value === "fixed" ? "fixed" : "percentage";
                      setValues((previous) => ({
                        ...previous,
                        discountType: nextType,
                        maxDiscountAmount:
                          nextType === "fixed"
                            ? ""
                            : previous.maxDiscountAmount,
                      }));
                      setState((previous) => {
                        const nextErrors = { ...previous.fieldErrors };
                        delete nextErrors.maxDiscountAmount;
                        delete nextErrors.discountValue;
                        return { ...previous, fieldErrors: nextErrors };
                      });
                    }}
                    disabled={pending}
                    className={adminSelectClass(false)}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed amount (Rs.)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="coupon-discount-value" className={adminLabelClass}>
                    {isPercentage ? "Percentage off" : "Amount off (Rs.)"}{" "}
                    <span className="text-danger">*</span>
                  </label>
                  <input
                    id="coupon-discount-value"
                    type="text"
                    inputMode="decimal"
                    value={values.discountValue}
                    onChange={(event) =>
                      update("discountValue", event.target.value)
                    }
                    placeholder={isPercentage ? "10" : "500"}
                    autoComplete="off"
                    aria-invalid={errors.discountValue ? "true" : undefined}
                    aria-describedby={
                      errors.discountValue
                        ? "coupon-discount-value-error"
                        : isPercentage
                          ? "coupon-discount-value-help"
                          : undefined
                    }
                    className={adminInputClass(Boolean(errors.discountValue))}
                  />
                  <FieldError
                    id="coupon-discount-value-error"
                    message={errors.discountValue}
                  />
                  {isPercentage ? (
                    <p
                      id="coupon-discount-value-help"
                      className={adminHelpClass}
                    >
                      Between 0 and 100 (for example 10 for 10% off).
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="coupon-min-order" className={adminLabelClass}>
                    Minimum order (Rs.)
                  </label>
                  <input
                    id="coupon-min-order"
                    type="text"
                    inputMode="decimal"
                    value={values.minOrderAmount}
                    onChange={(event) =>
                      update("minOrderAmount", event.target.value)
                    }
                    placeholder="0"
                    autoComplete="off"
                    aria-invalid={errors.minOrderAmount ? "true" : undefined}
                    aria-describedby={
                      errors.minOrderAmount
                        ? "coupon-min-order-error"
                        : "coupon-min-order-help"
                    }
                    className={adminInputClass(Boolean(errors.minOrderAmount))}
                  />
                  <FieldError
                    id="coupon-min-order-error"
                    message={errors.minOrderAmount}
                  />
                  <p id="coupon-min-order-help" className={adminHelpClass}>
                    Leave blank or 0 for no minimum. Based on the order subtotal
                    before delivery.
                  </p>
                </div>

                {isPercentage ? (
                  <div>
                    <label htmlFor="coupon-max-discount" className={adminLabelClass}>
                      Maximum discount (Rs.)
                    </label>
                    <input
                      id="coupon-max-discount"
                      type="text"
                      inputMode="decimal"
                      value={values.maxDiscountAmount}
                      onChange={(event) =>
                        update("maxDiscountAmount", event.target.value)
                      }
                      placeholder="No cap"
                      autoComplete="off"
                      aria-invalid={errors.maxDiscountAmount ? "true" : undefined}
                      aria-describedby={
                        errors.maxDiscountAmount
                          ? "coupon-max-discount-error"
                          : "coupon-max-discount-help"
                      }
                      className={adminInputClass(
                        Boolean(errors.maxDiscountAmount),
                      )}
                    />
                    <FieldError
                      id="coupon-max-discount-error"
                      message={errors.maxDiscountAmount}
                    />
                    <p id="coupon-max-discount-help" className={adminHelpClass}>
                      Optional cap for percentage discounts. Leave blank for no
                      limit.
                    </p>
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="coupon-usage-limit" className={adminLabelClass}>
                  Total usage limit
                </label>
                <input
                  id="coupon-usage-limit"
                  type="text"
                  inputMode="numeric"
                  value={values.usageLimit}
                  onChange={(event) => update("usageLimit", event.target.value)}
                  placeholder="Unlimited"
                  autoComplete="off"
                  aria-invalid={errors.usageLimit ? "true" : undefined}
                  aria-describedby={
                    errors.usageLimit
                      ? "coupon-usage-limit-error"
                      : "coupon-usage-limit-help"
                  }
                  className={adminInputClass(Boolean(errors.usageLimit))}
                />
                <FieldError
                  id="coupon-usage-limit-error"
                  message={errors.usageLimit}
                />
                <p id="coupon-usage-limit-help" className={adminHelpClass}>
                  {mode === "edit"
                    ? `Used ${usedCount} ${usedCount === 1 ? "time" : "times"} so far. Leave blank for unlimited uses.`
                    : "Leave blank for unlimited uses. Used count starts at 0."}
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Schedule &amp; visibility
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              Dates and times use Pakistan Standard Time (Asia/Karachi).
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="coupon-starts-at" className={adminLabelClass}>
                  Starts at
                </label>
                <input
                  id="coupon-starts-at"
                  type="datetime-local"
                  value={values.startsAt}
                  onChange={(event) => update("startsAt", event.target.value)}
                  aria-invalid={errors.startsAt ? "true" : undefined}
                  aria-describedby={
                    errors.startsAt
                      ? "coupon-starts-at-error"
                      : "coupon-starts-at-help"
                  }
                  className={adminInputClass(Boolean(errors.startsAt))}
                />
                <FieldError id="coupon-starts-at-error" message={errors.startsAt} />
                <p id="coupon-starts-at-help" className={adminHelpClass}>
                  Leave blank to start immediately.
                </p>
              </div>

              <div>
                <label htmlFor="coupon-expires-at" className={adminLabelClass}>
                  Expires at
                </label>
                <input
                  id="coupon-expires-at"
                  type="datetime-local"
                  value={values.expiresAt}
                  onChange={(event) => update("expiresAt", event.target.value)}
                  aria-invalid={errors.expiresAt ? "true" : undefined}
                  aria-describedby={
                    errors.expiresAt
                      ? "coupon-expires-at-error"
                      : "coupon-expires-at-help"
                  }
                  className={adminInputClass(Boolean(errors.expiresAt))}
                />
                <FieldError id="coupon-expires-at-error" message={errors.expiresAt} />
                <p id="coupon-expires-at-help" className={adminHelpClass}>
                  Leave blank for no expiry. Must be after the start time.
                </p>
              </div>

              <label
                htmlFor="coupon-active"
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-line/70 px-3.5 py-3 transition-colors hover:border-brand/30 hover:bg-brand-soft/40"
              >
                <input
                  id="coupon-active"
                  type="checkbox"
                  checked={values.isActive}
                  onChange={(event) => update("isActive", event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                />
                <span>
                  <span className="block text-sm font-medium text-ink">
                    Active
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                    Inactive coupons are rejected at checkout even inside the
                    valid dates.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/coupons" className={adminSecondaryButton}>
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className={`${adminPrimaryButton} sm:min-w-44`}
        >
          {pending ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="h-4 w-4" />
              {mode === "create" ? "Create coupon" : "Save changes"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
