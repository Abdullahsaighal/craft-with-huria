import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Package,
  PackageSearch,
  Sparkles,
  Truck,
  Wallet,
} from "lucide-react";
import { OrderPageSkeleton } from "@/components/orders/order-page-skeleton";
import { TrackOrderForm } from "@/components/orders/track-order-form";
import { siteConfig } from "@/config/site";
import { normalizeOrderNumber } from "@/lib/orders/lookup";
import { buildMetadata } from "@/lib/seo";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Track Your Order",
  description:
    "Track your Craft with Huria order with your order number and the phone number or email used at checkout. See delivery progress, 50% advance payment and remaining balance.",
  path: "/track-order",
});

const journey = [
  {
    icon: CheckCircle2,
    label: "Order placed",
    note: "Saved with your unique order number",
  },
  {
    icon: Wallet,
    label: "Advance verified",
    note: `${siteConfig.advancePaymentPercent}% advance payment confirmed`,
  },
  {
    icon: Package,
    label: "Packed with care",
    note: "Handmade and quality checked",
  },
  {
    icon: Truck,
    label: "Out for delivery",
    note: "Courier calls before arriving",
  },
];

const helpSteps = [
  {
    step: "01",
    icon: PackageSearch,
    title: "Enter your details",
    text: "Use your order number along with the phone number or email you gave us at checkout.",
  },
  {
    step: "02",
    icon: Wallet,
    title: "See status & payments",
    text: `View live delivery progress, the ${siteConfig.advancePaymentPercent}% advance due and the remaining balance in PKR.`,
  },
  {
    step: "03",
    icon: MessageCircle,
    title: "Pay or ask on WhatsApp",
    text: "We share Easypaisa, JazzCash or bank details on WhatsApp — send your receipt there to confirm.",
  },
];

export default function TrackOrderPage({
  searchParams,
}: PageProps<"/track-order">) {
  return (
    <div>
      <section className="on-dark relative isolate overflow-hidden bg-brand text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-dark via-brand to-brand-light"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grain opacity-[0.12] mix-blend-overlay"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots-light opacity-30 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-6 h-64 w-64 animate-blob rounded-full bg-accent/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 animate-blob-slow rounded-full bg-brand-light/50 blur-3xl"
        />

        <div className="container-page relative py-10 sm:py-14 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-sand/75"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            <span aria-current="page" className="text-white">
              Track your order
            </span>
          </nav>

          <div className="mt-7 grid items-center gap-9 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-accent-soft">
                <span
                  aria-hidden="true"
                  className="h-px w-7 bg-gradient-to-r from-accent to-accent/10"
                />
                Order tracking
              </p>
              <h1 className="mt-4 font-display text-4xl leading-[1.05] text-white text-balance sm:text-5xl lg:text-[3.6rem]">
                Track your{" "}
                <span className="text-shine italic">order</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-sand/85 sm:text-base">
                Follow your handmade gift from our studio to your doorstep.
                Enter your order number and checkout contact to see the latest
                status, delivery progress and payment details.
              </p>

              <ul className="mt-6 flex list-none flex-wrap gap-2.5">
                {[
                  "Live order status",
                  "Advance & balance shown",
                  "WhatsApp support",
                ].map((chip) => (
                  <li
                    key={chip}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-sand/90 backdrop-blur-sm"
                  >
                    <Sparkles
                      aria-hidden="true"
                      className="h-3.5 w-3.5 animate-twinkle text-accent"
                    />
                    {chip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-6 h-28 w-28 animate-blob rounded-full bg-accent/25 blur-2xl"
              />
              <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-5 shadow-[0_30px_80px_-35px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                    Your parcel journey
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sand/85">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent"
                    />
                    Live updates
                  </span>
                </div>

                <ol className="mt-5 space-y-4">
                  {journey.map((item, index) => (
                    <li key={item.label} className="relative flex gap-3.5">
                      {index < journey.length - 1 ? (
                        <span
                          aria-hidden="true"
                          className="absolute left-[17px] top-9 h-[calc(100%-12px)] w-px bg-gradient-to-b from-white/30 to-white/5"
                        />
                      ) : null}
                      <span className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/15 text-accent">
                        <item.icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className="text-sm font-semibold text-white">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-sand/75">
                          {item.note}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-sand-light py-8 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(213,164,106,0.16),transparent_60%)]"
        />
        <div className="container-page relative">
          <Suspense fallback={<OrderPageSkeleton />}>
            <TrackOrderContent searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <section className="border-t border-line/70 bg-white/70 py-12 sm:py-16">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              How tracking works
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight text-ink text-balance sm:text-4xl">
              From checkout to your{" "}
              <span className="italic text-brand">doorstep</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              Three simple steps to check your order, payments and delivery
              updates.
            </p>
          </div>

          <ol className="mt-8 grid list-none gap-4 md:grid-cols-3">
            {helpSteps.map((item) => (
              <li
                key={item.step}
                className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 -top-6 font-display text-7xl font-semibold text-brand/[0.06] transition-colors group-hover:text-accent/10"
                >
                  {item.step}
                </span>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <item.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {item.text}
                </p>
              </li>
            ))}
          </ol>

          <div className="on-dark relative mt-8 overflow-hidden rounded-[2rem] bg-brand p-6 text-white shadow-card sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-dark via-brand to-brand-light"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 animate-blob rounded-full bg-accent/20 blur-3xl"
            />
            <div className="relative grid items-center gap-6 lg:grid-cols-[1.4fr_0.6fr]">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                  <Wallet aria-hidden="true" className="h-4 w-4" />
                  Payment reminder
                </p>
                <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">
                  {siteConfig.advancePaymentPercent}% advance confirms every
                  order
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sand/80">
                  Pay {siteConfig.advancePaymentPercent}% of your order total
                  to confirm it, and the remaining{" "}
                  {100 - siteConfig.advancePaymentPercent}% on delivery. Our
                  team shares Easypaisa, JazzCash or bank transfer details on
                  WhatsApp — send your receipt there with your order number.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={getWhatsAppUrl(
                    `Hello ${siteConfig.name}, I need help with my order payment or tracking.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
                <Link
                  href="/faq#ordering-payments"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
                >
                  Payment FAQs
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

async function TrackOrderContent({
  searchParams,
}: Pick<PageProps<"/track-order">, "searchParams">) {
  const params = await searchParams;
  const rawOrder = params.order;
  const initialOrderNumber =
    typeof rawOrder === "string"
      ? normalizeOrderNumber(rawOrder).slice(0, 40)
      : "";

  return (
    <TrackOrderForm
      key={initialOrderNumber}
      initialOrderNumber={initialOrderNumber}
    />
  );
}
