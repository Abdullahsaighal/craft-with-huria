"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { OrderDetailsView } from "@/components/orders/order-details-view";
import { siteConfig } from "@/config/site";
import { trackOrderAction } from "@/app/(store)/track-order/actions";
import { ADVANCE_PAYMENT_PERCENT } from "@/lib/payments/advance";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type { TrackOrderState } from "@/types/orders";

interface TrackOrderFormProps {
  initialOrderNumber?: string;
}

const inputBase =
  "w-full rounded-xl border bg-white px-4 text-sm text-ink placeholder:text-ink-soft/60 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";

function inputClass(hasError: boolean) {
  return `${inputBase} h-11 ${
    hasError ? "border-danger/60" : "border-line"
  }`;
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-danger">
      {" "}
      *
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-danger">
      {message}
    </p>
  );
}

const initialState: TrackOrderState = {
  status: "idle",
  error: null,
  fieldErrors: {},
  order: null,
};

export function TrackOrderForm({
  initialOrderNumber = "",
}: TrackOrderFormProps) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [contact, setContact] = useState("");
  const [state, setState] = useState<TrackOrderState>(initialState);
  const [isPending, setIsPending] = useState(false);
  const submittingRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const fieldErrors = state.fieldErrors;

  useEffect(() => {
    if (state.status !== "found" || !state.order) return;
    resultRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [state.status, state.order, reduceMotion]);

  function handleOrderNumberChange(value: string) {
    setOrderNumber(value.toUpperCase());
    if (state.error || state.fieldErrors.orderNumber) {
      setState((previous) => ({
        ...previous,
        status: previous.status === "found" ? "found" : "idle",
        error: null,
        fieldErrors: { ...previous.fieldErrors, orderNumber: undefined },
      }));
    }
  }

  function handleContactChange(value: string) {
    setContact(value);
    if (state.error || state.fieldErrors.contact) {
      setState((previous) => ({
        ...previous,
        status: previous.status === "found" ? "found" : "idle",
        error: null,
        fieldErrors: { ...previous.fieldErrors, contact: undefined },
      }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsPending(true);

    const formData = new FormData(event.currentTarget);

    try {
      const result = await trackOrderAction(formData);
      setState(result);
    } catch {
      setState({
        status: "unavailable",
        error:
          "We could not check your order right now. Please try again or contact us on WhatsApp.",
        fieldErrors: {},
        order: null,
      });
    } finally {
      submittingRef.current = false;
      setIsPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        noValidate
        className="relative overflow-hidden rounded-[2rem] border border-line bg-white p-5 shadow-card sm:p-8"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-accent to-brand-light"
        />
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-light text-white shadow-[0_12px_30px_-14px_rgba(15,76,76,0.8)]">
              <Package aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl text-ink sm:text-[1.7rem]">
                Find your order
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Enter your order number and the phone number or email you used
                at checkout to see delivery progress, advance payment and
                balance.
              </p>
            </div>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-line bg-sand-light/70 px-3 py-1.5 text-[11px] font-semibold text-ink-soft sm:inline-flex">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
            Secure lookup
          </span>
        </div>

        {state.error ? (
          <div
            id="track-order-error"
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <span>{state.error}</span>
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 rounded-2xl border border-line/70 bg-sand-light/50 p-4 sm:grid-cols-2 sm:p-5">
          <div>
            <label
              htmlFor="track-order-number"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Order number
              <RequiredMark />
            </label>
            <input
              id="track-order-number"
              name="orderNumber"
              type="text"
              required
              autoComplete="off"
              placeholder="e.g. NV-261223-A1B2C3"
              maxLength={40}
              value={orderNumber}
              onChange={(event) => handleOrderNumberChange(event.target.value)}
              aria-invalid={fieldErrors.orderNumber ? "true" : undefined}
              aria-describedby={
                fieldErrors.orderNumber ? "track-order-number-error" : undefined
              }
              className={inputClass(Boolean(fieldErrors.orderNumber))}
            />
            <FieldError
              id="track-order-number-error"
              message={fieldErrors.orderNumber}
            />
          </div>

          <div>
            <label
              htmlFor="track-order-contact"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Phone or email
              <RequiredMark />
            </label>
            <input
              id="track-order-contact"
              name="contact"
              type="text"
              required
              autoComplete="off"
              placeholder="e.g. 0300 1234567 or you@example.com"
              maxLength={120}
              value={contact}
              onChange={(event) => handleContactChange(event.target.value)}
              aria-invalid={fieldErrors.contact ? "true" : undefined}
              aria-describedby={
                fieldErrors.contact ? "track-order-contact-error" : undefined
              }
              className={inputClass(Boolean(fieldErrors.contact))}
            />
            <FieldError
              id="track-order-contact-error"
              message={fieldErrors.contact}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand to-brand-dark px-6 text-sm font-semibold text-white shadow-[0_16px_35px_-18px_rgba(15,76,76,0.9)] transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-18px_rgba(15,76,76,0.9)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
          >
            {isPending ? (
              <>
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                />
                Checking...
              </>
            ) : (
              <>
                <Search aria-hidden="true" className="h-4 w-4" />
                Track Order
              </>
            )}
          </button>
          <p className="text-xs leading-relaxed text-ink-soft">
            Your order number is shown on your confirmation screen and in our
            WhatsApp messages.
          </p>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent/25 bg-accent-soft/40 px-4 py-3 text-xs leading-relaxed text-ink-soft">
          <Wallet
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark"
          />
          <span>
            <span className="font-semibold text-ink">
              {ADVANCE_PAYMENT_PERCENT}% advance payment required:
            </span>{" "}
            every order is confirmed after the advance is received, with the
            remaining {100 - ADVANCE_PAYMENT_PERCENT}% paid on delivery. We
            share Easypaisa, JazzCash or bank details on WhatsApp.
          </span>
        </div>
      </form>

      {state.status === "found" && state.order ? (
        <div ref={resultRef} className="scroll-mt-28">
          <OrderDetailsView order={state.order} variant="tracking" />
        </div>
      ) : null}

      {state.status !== "found" ? (
        <div className="relative overflow-hidden rounded-[2rem] border border-brand/10 bg-gradient-to-br from-white to-brand-soft/40 p-5 shadow-card sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/10 blur-2xl"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-whatsapp/10 text-whatsapp">
                <MessageCircle aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg text-ink">
                  Need help finding your order?
                </h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-soft">
                  Message us on WhatsApp with the name and phone number you
                  used at checkout, and we&apos;ll look it up for you.
                </p>
              </div>
            </div>
            <a
              href={getWhatsAppUrl(
                `Hello ${siteConfig.name}, I need help tracking my order.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white shadow-[0_14px_30px_-16px_rgba(37,211,102,0.9)] transition-all hover:-translate-y-0.5 hover:bg-whatsapp-dark"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
