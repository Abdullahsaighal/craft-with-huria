"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, MessageCircle, Send } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";

interface ContactErrors {
  name?: string;
  message?: string;
}

const inputBase =
  "w-full rounded-xl border bg-sand-light/60 px-4 text-sm text-ink placeholder:text-ink-soft/60 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";

function inputClass(hasError: boolean) {
  return `${inputBase} h-11 ${hasError ? "border-danger/60" : "border-line"}`;
}

function textareaClass(hasError: boolean) {
  return `${inputBase} min-h-32 py-3 ${
    hasError ? "border-danger/60" : "border-line"
  }`;
}

export function ContactWhatsAppForm() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [opened, setOpened] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanMessage = message.trim();
    const nextErrors: ContactErrors = {};

    if (!cleanName) {
      nextErrors.name = "Please enter your name.";
    } else if (cleanName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    } else if (cleanName.length > 80) {
      nextErrors.name = "Name must be 80 characters or fewer.";
    }

    if (!cleanMessage) {
      nextErrors.message = "Please write a short message.";
    } else if (cleanMessage.length < 5) {
      nextErrors.message = "Message must be at least 5 characters.";
    } else if (cleanMessage.length > 600) {
      nextErrors.message = "Message must be 600 characters or fewer.";
    }

    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.message) {
      setOpened(false);
      return;
    }

    const text = `Hello ${siteConfig.name}, my name is ${cleanName}. ${cleanMessage}`;
    window.open(getWhatsAppUrl(text), "_blank", "noopener,noreferrer");
    setOpened(true);
  }

  const fallbackHref = getWhatsAppUrl(
    `Hello ${siteConfig.name}, I have a question about your products.`,
  );

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-whatsapp/10 text-whatsapp-dark">
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-2xl text-ink">
            Send us a WhatsApp message
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Write your message here and we&apos;ll open WhatsApp with it ready
            to send. You can review it before sending.
          </p>
        </div>
      </div>

      {opened ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>
            WhatsApp should have opened in a new tab with your message ready.
            If it didn&apos;t, use the direct chat link below.
          </span>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 space-y-4"
      >
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Your name
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={80}
            placeholder="e.g. Ayesha Khan"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) {
                setErrors((current) => ({ ...current, name: undefined }));
              }
            }}
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={inputClass(Boolean(errors.name))}
          />
          {errors.name ? (
            <p
              id="contact-name-error"
              className="mt-1.5 text-xs font-medium text-danger"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Message
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            maxLength={600}
            placeholder="Ask about a product, an order or a return…"
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (errors.message) {
                setErrors((current) => ({ ...current, message: undefined }));
              }
            }}
            aria-invalid={errors.message ? "true" : undefined}
            aria-describedby={
              errors.message ? "contact-message-error" : "contact-message-hint"
            }
            className={textareaClass(Boolean(errors.message))}
          />
          <div className="mt-1.5 flex items-start justify-between gap-3">
            <div>
              {errors.message ? (
                <p
                  id="contact-message-error"
                  className="text-xs font-medium text-danger"
                >
                  {errors.message}
                </p>
              ) : null}
            </div>
            <p
              id="contact-message-hint"
              className="shrink-0 text-xs text-ink-soft"
            >
              {message.length} / 600
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark sm:w-auto"
          >
            <Send aria-hidden="true" className="h-4 w-4" />
            Continue on WhatsApp
          </button>
          <a
            href={fallbackHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-xs font-semibold text-brand underline decoration-line underline-offset-4 transition-colors hover:text-accent-dark"
          >
            Or open WhatsApp directly
          </a>
        </div>
      </form>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
        <AlertCircle
          aria-hidden="true"
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-dark"
        />
        We reply during store hours: {siteConfig.contact.hours}.
      </p>
    </div>
  );
}
