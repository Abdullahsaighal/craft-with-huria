"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Save, Truck } from "lucide-react";
import { isNextRedirectError } from "@/lib/admin/redirect";
import { updateSettingsAction } from "@/app/admin/(dashboard)/settings/actions";
import { formatPrice } from "@/lib/format";
import type { AdminActionState, SettingsFormInput } from "@/types/admin";
import {
  adminCardClass,
  adminHelpClass,
  adminInputClass,
  adminLabelClass,
  adminPrimaryButton,
} from "./form-styles";
import { FieldError, FormAlert } from "./form-feedback";

export function SettingsForm({
  initialValues,
}: {
  initialValues: SettingsFormInput;
}) {
  const [values, setValues] = useState<SettingsFormInput>(initialValues);
  const [state, setState] = useState<AdminActionState>({
    status: "idle",
    message: "",
    fieldErrors: {},
  });
  const [pending, setPending] = useState(false);

  const errors = state.fieldErrors;

  function update<K extends keyof SettingsFormInput>(
    key: K,
    value: SettingsFormInput[K],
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
      const result = await updateSettingsAction(values);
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

  const feeNumber = Number(values.deliveryFee);
  const thresholdNumber = Number(values.freeDeliveryThreshold);
  const previewValid =
    values.deliveryFee.trim() !== "" &&
    values.freeDeliveryThreshold.trim() !== "" &&
    Number.isFinite(feeNumber) &&
    feeNumber >= 0 &&
    Number.isFinite(thresholdNumber) &&
    thresholdNumber >= 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert state={state} />

      <section className={`${adminCardClass} p-5 sm:p-6`}>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Truck aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink">Delivery charges</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              These rules are applied at checkout and shown in the cart
              summary. Amounts are in Pakistani Rupees (Rs.).
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-delivery-fee" className={adminLabelClass}>
              Delivery fee (Rs.) <span className="text-danger">*</span>
            </label>
            <input
              id="settings-delivery-fee"
              type="text"
              inputMode="decimal"
              value={values.deliveryFee}
              onChange={(event) => update("deliveryFee", event.target.value)}
              placeholder="250"
              autoComplete="off"
              aria-invalid={errors.deliveryFee ? "true" : undefined}
              aria-describedby={
                errors.deliveryFee
                  ? "settings-delivery-fee-error"
                  : "settings-delivery-fee-help"
              }
              className={adminInputClass(Boolean(errors.deliveryFee))}
            />
            <FieldError
              id="settings-delivery-fee-error"
              message={errors.deliveryFee}
            />
            <p id="settings-delivery-fee-help" className={adminHelpClass}>
              Flat delivery charge for orders below the free-delivery
              threshold. Enter 0 for free delivery on every order.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-free-delivery-threshold"
              className={adminLabelClass}
            >
              Free delivery threshold (Rs.){" "}
              <span className="text-danger">*</span>
            </label>
            <input
              id="settings-free-delivery-threshold"
              type="text"
              inputMode="decimal"
              value={values.freeDeliveryThreshold}
              onChange={(event) =>
                update("freeDeliveryThreshold", event.target.value)
              }
              placeholder="5000"
              autoComplete="off"
              aria-invalid={errors.freeDeliveryThreshold ? "true" : undefined}
              aria-describedby={
                errors.freeDeliveryThreshold
                  ? "settings-free-delivery-threshold-error"
                  : "settings-free-delivery-threshold-help"
              }
              className={adminInputClass(Boolean(errors.freeDeliveryThreshold))}
            />
            <FieldError
              id="settings-free-delivery-threshold-error"
              message={errors.freeDeliveryThreshold}
            />
            <p
              id="settings-free-delivery-threshold-help"
              className={adminHelpClass}
            >
              Orders with a subtotal of this amount or more get free delivery.
              Based on the subtotal after any discount.
            </p>
          </div>
        </div>

        {previewValid ? (
          <div className="mt-5 rounded-xl border border-brand/15 bg-brand-soft/50 px-4 py-3 text-sm leading-relaxed text-ink">
            {feeNumber === 0 ? (
              <>
                Customers currently see <strong>free delivery</strong> on every
                order.
              </>
            ) : thresholdNumber === 0 ? (
              <>
                Because the threshold is Rs. 0, customers see{" "}
                <strong>free delivery</strong> on every order.
              </>
            ) : (
              <>
                Orders with a subtotal under{" "}
                <strong>{formatPrice(thresholdNumber)}</strong> pay a{" "}
                <strong>{formatPrice(feeNumber)}</strong> delivery fee. Orders
                at or above <strong>{formatPrice(thresholdNumber)}</strong> get{" "}
                <strong>free delivery</strong>.
              </>
            )}
          </div>
        ) : null}
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className={`${adminPrimaryButton} w-full sm:w-auto sm:min-w-44`}
        >
          {pending ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="h-4 w-4" />
              Save settings
            </>
          )}
        </button>
      </div>
    </form>
  );
}
