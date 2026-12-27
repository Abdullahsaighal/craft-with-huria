import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Truck,
} from "lucide-react";
import { HelpBanner } from "@/components/home/help-banner";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { getStoreSettings } from "@/lib/settings/store-settings";

export const metadata: Metadata = buildMetadata({
  title: "Shipping & Delivery",
  description: `Delivery charges, timelines and tracking for ${siteConfig.name} orders across Pakistan. A ${siteConfig.advancePaymentPercent}% advance payment confirms your order, with the rest due on delivery.`,
  path: "/shipping",
});

const steps = [
  {
    title: "Place your order",
    description: `Checkout as a guest — a ${siteConfig.advancePaymentPercent}% advance payment is required to confirm every order. Your order is saved with a unique order number.`,
  },
  {
    title: "Pay advance & we pack",
    description: `Our team shares Easypaisa, JazzCash or bank transfer details on WhatsApp, confirms your ${siteConfig.advancePaymentPercent}% advance, then carefully packs your order within 24–48 hours (Monday to Saturday).`,
  },
  {
    title: "Courier delivers",
    description: `The courier calls the phone number you gave us before arriving. For COD orders, pay the remaining ${100 - siteConfig.advancePaymentPercent}% balance in cash on delivery.`,
  },
  {
    title: "Track any time",
    description:
      "Use your order number and phone or email on the Track Order page to see the latest status.",
  },
];

export default async function ShippingPage() {
  const settings = await getStoreSettings();
  const fee = settings.deliveryFee;
  const threshold = settings.freeDeliveryThreshold;
  const freeOnAll = threshold <= 0 || fee <= 0;

  const highlights = [
    {
      icon: Truck,
      label: "Delivery fee",
      value: freeOnAll ? "Free" : formatPrice(fee),
      detail: freeOnAll
        ? "On every order across Pakistan"
        : "Flat fee per order, anywhere in Pakistan",
    },
    {
      icon: PackageCheck,
      label: "Free delivery",
      value: freeOnAll ? "All orders" : `Over ${formatPrice(threshold)}`,
      detail: "Applied automatically at checkout",
    },
    {
      icon: Clock,
      label: "Dispatch time",
      value: "24–48 hours",
      detail: "Monday to Saturday, excluding public holidays",
    },
    {
      icon: MapPin,
      label: "Delivery estimate",
      value: siteConfig.deliveryEstimates.standard,
      detail: `${siteConfig.deliveryEstimates.remote} for remote areas`,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Delivery info"
        title="Shipping & delivery"
        description={`Everything you need to know about getting your order to your door — delivered across ${siteConfig.country}, with ${siteConfig.advancePaymentPercent}% advance payment to confirm and the rest on delivery.`}
        breadcrumb="Shipping & Delivery"
        path="/shipping"
      />

      <section className="py-12 sm:py-16">
        <div className="container-page space-y-12">
          <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((item) => (
              <li
                key={item.label}
                className="rounded-2xl border border-line bg-white p-5 shadow-card"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <item.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                  {item.label}
                </p>
                <p className="mt-1 font-display text-2xl text-ink">
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
              <h2 className="font-display text-2xl text-ink">
                Delivery charges
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Delivery is calculated automatically from your order subtotal
                before any coupon discount. The exact fee is shown on the
                checkout page before you place your order.
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-line">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    Delivery charges by order subtotal
                  </caption>
                  <thead className="bg-sand text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Order subtotal
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Delivery fee
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line bg-white">
                    {freeOnAll ? (
                      <tr>
                        <td className="px-4 py-3.5 text-ink">Every order</td>
                        <td className="px-4 py-3.5 text-right font-semibold text-success">
                          Free
                        </td>
                      </tr>
                    ) : (
                      <>
                        <tr>
                          <td className="px-4 py-3.5 text-ink">
                            Below {formatPrice(threshold)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-ink">
                            {formatPrice(fee)}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3.5 text-ink">
                            {formatPrice(threshold)} or more
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-success">
                            Free
                          </td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                Delivery charges are not refundable unless an item arrives
                faulty or incorrect — see our{" "}
                <Link
                  href="/returns"
                  className="font-semibold text-brand underline decoration-line underline-offset-4 transition-colors hover:text-accent-dark"
                >
                  Returns &amp; Exchanges
                </Link>{" "}
                page for details.
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
              <h2 className="font-display text-2xl text-ink">
                How delivery works
              </h2>
              <ol className="mt-5 space-y-5">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {step.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
              <h2 className="font-display text-2xl text-ink">
                Delivery times
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-2.5">
                  <Clock
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  />
                  <span>
                    <span className="font-semibold text-ink">
                      Major cities:
                    </span>{" "}
                    usually delivered within{" "}
                    {siteConfig.deliveryEstimates.standard} after dispatch.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  />
                  <span>
                    <span className="font-semibold text-ink">
                      Smaller towns and remote areas:
                    </span>{" "}
                    please allow {siteConfig.deliveryEstimates.remote}.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <PackageCheck
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  />
                  <span>
                    Orders placed on Sunday or a public holiday are processed
                    on the next working day. Sales, bad weather or courier
                    disruptions can occasionally add a little time — we will
                    keep you posted on WhatsApp.
                  </span>
                </li>
              </ul>
            </div>

            <div className="on-dark rounded-3xl border border-brand/15 bg-brand p-5 text-white shadow-card sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                Where is my order?
              </p>
              <h2 className="mt-2 font-display text-2xl">
                Track your delivery in seconds
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-sand/80">
                Enter your order number together with the phone number or email
                you used at checkout to see the latest status and next steps.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/track-order"
                  className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand transition-colors hover:bg-sand"
                >
                  Track your order
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HelpBanner />
    </>
  );
}
