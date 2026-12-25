"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { isNextRedirectError } from "@/lib/admin/redirect";
import { updateOrderStatusAction } from "@/app/admin/(dashboard)/orders/actions";
import { orderStatusLabels, paymentStatusLabels } from "@/lib/orders/display";
import { orderStatuses, paymentStatuses } from "@/types/orders";
import type { OrderStatus, PaymentStatus } from "@/types/orders";
import type { AdminActionState } from "@/types/admin";
import {
  adminCardClass,
  adminLabelClass,
  adminPrimaryButton,
  adminSelectClass,
} from "./form-styles";
import { FieldError, FormAlert } from "./form-feedback";

interface OrderStatusFormProps {
  orderId: string;
  initialOrderStatus: OrderStatus;
  initialPaymentStatus: PaymentStatus;
}

export function OrderStatusForm({
  orderId,
  initialOrderStatus,
  initialPaymentStatus,
}: OrderStatusFormProps) {
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(initialOrderStatus);
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>(initialPaymentStatus);
  const [state, setState] = useState<AdminActionState>({
    status: "idle",
    message: "",
    fieldErrors: {},
  });
  const [pending, setPending] = useState(false);

  const errors = state.fieldErrors;
  const dirty =
    orderStatus !== initialOrderStatus || paymentStatus !== initialPaymentStatus;

  async function handleSubmit() {
    if (pending) return;
    setPending(true);
    setState({ status: "idle", message: "", fieldErrors: {} });

    try {
      const result = await updateOrderStatusAction(orderId, {
        orderStatus,
        paymentStatus,
      });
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

  return (
    <section className={`${adminCardClass} p-5 sm:p-6`}>
      <h2 className="text-base font-semibold text-ink">Update status</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        Status changes are reflected immediately on the customer&apos;s order
        tracking page.
      </p>

      <form
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
        noValidate
      >
        <FormAlert state={state} />

        <div>
          <label htmlFor="order-status" className={adminLabelClass}>
            Order status
          </label>
          <select
            id="order-status"
            value={orderStatus}
            onChange={(event) => {
              setOrderStatus(event.target.value as OrderStatus);
              setState((previous) =>
                previous.status === "success"
                  ? { ...previous, status: "idle", message: "" }
                  : previous,
              );
            }}
            disabled={pending}
            aria-invalid={errors.orderStatus ? "true" : undefined}
            aria-describedby={
              errors.orderStatus ? "order-status-error" : "order-status-help"
            }
            className={adminSelectClass(Boolean(errors.orderStatus))}
          >
            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {orderStatusLabels[status]}
              </option>
            ))}
          </select>
          <FieldError id="order-status-error" message={errors.orderStatus} />
          <p id="order-status-help" className="mt-1.5 text-xs leading-relaxed text-ink-soft">
            Marking an order as cancelled does not automatically add its items
            back to stock — adjust stock manually if needed.
          </p>
        </div>

        <div>
          <label htmlFor="payment-status" className={adminLabelClass}>
            Payment status
          </label>
          <select
            id="payment-status"
            value={paymentStatus}
            onChange={(event) => {
              setPaymentStatus(event.target.value as PaymentStatus);
              setState((previous) =>
                previous.status === "success"
                  ? { ...previous, status: "idle", message: "" }
                  : previous,
              );
            }}
            disabled={pending}
            aria-invalid={errors.paymentStatus ? "true" : undefined}
            aria-describedby={
              errors.paymentStatus ? "payment-status-error" : undefined
            }
            className={adminSelectClass(Boolean(errors.paymentStatus))}
          >
            {paymentStatuses.map((status) => (
              <option key={status} value={status}>
                {paymentStatusLabels[status]}
              </option>
            ))}
          </select>
          <FieldError
            id="payment-status-error"
            message={errors.paymentStatus}
          />
        </div>

        <button
          type="submit"
          disabled={pending || !dirty}
          className={`${adminPrimaryButton} w-full`}
        >
          {pending ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Updating…
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="h-4 w-4" />
              Save status
            </>
          )}
        </button>
        {!dirty && state.status !== "success" ? (
          <p className="text-center text-xs text-ink-soft">
            Change a status to enable saving.
          </p>
        ) : null}
      </form>
    </section>
  );
}
