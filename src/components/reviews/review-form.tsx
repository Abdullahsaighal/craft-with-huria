"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Send,
  Star,
} from "lucide-react";
import { submitReviewAction } from "@/app/(store)/product/[slug]/actions";
import { siteConfig } from "@/config/site";
import {
  initialReviewFormValues,
  initialReviewSubmitState,
} from "@/lib/reviews/validation";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type {
  ReviewFieldName,
  ReviewFormValues,
  ReviewSubmitState,
} from "@/types/reviews";

interface ReviewFormProps {
  productId: string;
  productName: string;
  reviewsEnabled: boolean;
}

const inputBase =
  "w-full rounded-xl border bg-sand-light/60 px-4 text-sm text-ink placeholder:text-ink-soft/60 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";

function inputClass(hasError: boolean) {
  return `${inputBase} h-11 ${
    hasError ? "border-danger/60" : "border-line"
  }`;
}

function textareaClass(hasError: boolean) {
  return `${inputBase} min-h-28 py-3 ${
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

export function ReviewForm({
  productId,
  productName,
  reviewsEnabled,
}: ReviewFormProps) {
  const [values, setValues] = useState<ReviewFormValues>(
    initialReviewFormValues,
  );
  const [state, setState] = useState<ReviewSubmitState>(
    initialReviewSubmitState,
  );
  const [isPending, setIsPending] = useState(false);
  const submittingRef = useRef(false);
  const fieldErrors = state.fieldErrors;

  function updateField<K extends keyof ReviewFormValues>(
    field: K,
    value: ReviewFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    const fieldName = field as ReviewFieldName;
    if (fieldErrors[fieldName]) {
      setState((current) => ({
        ...current,
        fieldErrors: { ...current.fieldErrors, [fieldName]: undefined },
      }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewsEnabled || submittingRef.current) return;
    submittingRef.current = true;
    setIsPending(true);

    const formData = new FormData(event.currentTarget);
    formData.set("productId", productId);
    formData.set("customerName", values.customerName);
    formData.set("customerEmail", values.customerEmail);
    formData.set("rating", values.rating > 0 ? String(values.rating) : "");
    formData.set("comment", values.comment);

    try {
      const result = await submitReviewAction(state, formData);
      setState(result);
      if (result.status === "success") {
        setValues(initialReviewFormValues);
      }
    } catch {
      setState({
        status: "error",
        message:
          "We could not submit your review right now. Please try again or message us on WhatsApp.",
        fieldErrors: {},
      });
    } finally {
      submittingRef.current = false;
      setIsPending(false);
    }
  }

  return (
    <form
      id="write-review"
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      noValidate
      className="mt-6 scroll-mt-28 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7"
    >
      <h3 className="font-display text-xl text-ink">Write a review</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        Bought the {productName}? Share your honest thoughts. Reviews are
        published after a quick check by our team.
      </p>

      {!reviewsEnabled ? (
        <div
          role="status"
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-accent/30 bg-accent-soft/70 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2 leading-relaxed">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark"
            />
            <span>
              Online reviews are not open right now. You can still share your
              feedback with us on WhatsApp.
            </span>
          </p>
          <a
            href={getWhatsAppUrl(
              `Hello ${siteConfig.name}, I would like to share a review for ${productName}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 text-xs font-semibold text-white transition-colors hover:bg-whatsapp-dark"
          >
            <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
            Share on WhatsApp
          </a>
        </div>
      ) : null}

      {state.status === "success" && state.message ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>{state.message}</span>
        </div>
      ) : null}

      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      ) : null}

      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="review-website">Leave this field empty</label>
        <input
          id="review-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="mt-5">
        <fieldset
          aria-describedby={
            fieldErrors.rating ? "review-rating-error" : undefined
          }
        >
          <legend className="text-sm font-medium text-ink">
            Your rating
            <RequiredMark />
          </legend>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <label key={star} className="group cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={values.rating === star}
                  onChange={() => updateField("rating", star)}
                  className="peer sr-only"
                />
                <Star
                  aria-hidden="true"
                  className="h-8 w-8 rounded text-ink-soft/70 transition group-hover:scale-110 group-hover:text-accent-dark peer-checked:fill-accent-dark peer-checked:text-accent-dark peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50"
                />
                <span className="sr-only">
                  {star} {star === 1 ? "star" : "stars"}
                </span>
              </label>
            ))}
            <span className="ml-2 text-xs font-medium text-ink-soft">
              {values.rating > 0 ? `${values.rating} / 5` : "Tap a star to rate"}
            </span>
          </div>
          <FieldError id="review-rating-error" message={fieldErrors.rating} />
        </fieldset>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="review-name"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Your name
            <RequiredMark />
          </label>
          <input
            id="review-name"
            name="customerName"
            type="text"
            required
            autoComplete="name"
            maxLength={80}
            placeholder="e.g. Ayesha K."
            value={values.customerName}
            onChange={(event) =>
              updateField("customerName", event.target.value)
            }
            aria-invalid={fieldErrors.customerName ? "true" : undefined}
            aria-describedby={
              fieldErrors.customerName ? "review-name-error" : undefined
            }
            className={inputClass(Boolean(fieldErrors.customerName))}
          />
          <FieldError
            id="review-name-error"
            message={fieldErrors.customerName}
          />
        </div>

        <div>
          <label
            htmlFor="review-email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Email{" "}
            <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <input
            id="review-email"
            name="customerEmail"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="you@example.com"
            value={values.customerEmail}
            onChange={(event) =>
              updateField("customerEmail", event.target.value)
            }
            aria-invalid={fieldErrors.customerEmail ? "true" : undefined}
            aria-describedby={
              fieldErrors.customerEmail ? "review-email-error" : undefined
            }
            className={inputClass(Boolean(fieldErrors.customerEmail))}
          />
          <FieldError
            id="review-email-error"
            message={fieldErrors.customerEmail}
          />
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="review-comment"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Your review
          <RequiredMark />
        </label>
        <textarea
          id="review-comment"
          name="comment"
          required
          rows={4}
          maxLength={1500}
          placeholder="What did you like? How is the quality, size or finish?"
          value={values.comment}
          onChange={(event) => updateField("comment", event.target.value)}
          aria-invalid={fieldErrors.comment ? "true" : undefined}
          aria-describedby={
            fieldErrors.comment ? "review-comment-error" : "review-comment-hint"
          }
          className={textareaClass(Boolean(fieldErrors.comment))}
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <div>
            <FieldError
              id="review-comment-error"
              message={fieldErrors.comment}
            />
          </div>
          <p
            id="review-comment-hint"
            className="shrink-0 text-xs text-ink-soft"
          >
            {values.comment.length} / 1500
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={isPending || !reviewsEnabled}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isPending ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send aria-hidden="true" className="h-4 w-4" />
              Submit review
            </>
          )}
        </button>
        <p className="text-xs leading-relaxed text-ink-soft">
          We never publish your email address.
        </p>
      </div>
    </form>
  );
}
