import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  MessageCircle,
  PackageCheck,
  RotateCcw,
  Wallet,
  X,
} from "lucide-react";
import { HelpBanner } from "@/components/home/help-banner";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Returns & Exchanges",
  description: `Our ${siteConfig.returnWindowDays}-day returns and exchanges policy at ${siteConfig.name}. Simple steps, clear refunds and WhatsApp support.`,
  path: "/returns",
});

const highlights = [
  {
    icon: RotateCcw,
    label: "Return window",
    value: `${siteConfig.returnWindowDays} days`,
    detail: "From the day your order is delivered",
  },
  {
    icon: PackageCheck,
    label: "Condition",
    value: "Original",
    detail: "Unused, unwashed, in original packaging",
  },
  {
    icon: MessageCircle,
    label: "How to start",
    value: "WhatsApp",
    detail: "Message us with your order number",
  },
  {
    icon: Wallet,
    label: "Refunds",
    value: "7 working days",
    detail: "After your return passes inspection",
  },
];

const eligible = [
  "Requested within 7 days of delivery.",
  "The item is unused, unwashed and undamaged.",
  "It is in its original packaging with any tags or labels attached.",
  "You can share your order number as proof of purchase.",
];

const notEligible = [
  "Used or opened items such as opened chocolates, food items or used bouquets.",
  "Used bouquets and fresh or artificial flower arrangements.",
  "Items that have been washed, assembled incorrectly or damaged after delivery.",
  "Returns requested after the 7-day window has passed.",
];

const steps = [
  {
    title: "Message us on WhatsApp",
    description:
      "Send your order number, the item you want to return or exchange and a short note about why. Photos help a lot for damaged items.",
  },
  {
    title: "We confirm eligibility",
    description:
      "Our team checks your request and replies with the next steps, including where to send the item and how to pack it safely.",
  },
  {
    title: "Send the item back",
    description:
      "Return the item in its original packaging with any accessories included. Keep your courier receipt until your return is resolved.",
  },
  {
    title: "Inspection & resolution",
    description:
      "Once the item reaches us and passes inspection, we arrange your exchange or refund and confirm on WhatsApp.",
  },
];

export default function ReturnsPage() {
  return (
    <>
      <PageHero
        eyebrow="Peace of mind"
        title="Returns & exchanges"
        description={`If something is not quite right, we are here to help. You have ${siteConfig.returnWindowDays} days from delivery to request a return or exchange.`}
        breadcrumb="Returns & Exchanges"
        path="/returns"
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
                What can be returned
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                To qualify for a return or exchange, the item should meet all
                of the following:
              </p>
              <ul className="mt-4 space-y-3">
                {eligible.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                      <Check aria-hidden="true" className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
              <h2 className="font-display text-2xl text-ink">
                What cannot be returned
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                For hygiene, safety and quality reasons, the following are not
                eligible:
              </p>
              <ul className="mt-4 space-y-3">
                {notEligible.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
                      <X aria-hidden="true" className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
            <h2 className="font-display text-2xl text-ink">
              How to return or exchange
            </h2>
            <ol className="mt-5 grid list-none gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
              <h2 className="font-display text-2xl text-ink">
                Refunds &amp; exchanges
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-soft">
                <p>
                  Refunds are usually processed within 7 working days after
                  your return has been received and inspected. Cash on Delivery
                  orders are refunded through bank transfer or mobile wallet;
                  bank transfer orders are refunded to the same account used
                  for payment.
                </p>
                <p>
                  Exchanges depend on stock availability. Tell us which colour
                  or size you would prefer when you contact us and we will
                  confirm availability and any price difference.
                </p>
                <p>
                  If your item is faulty, damaged or incorrect, we cover the
                  cost of return delivery. For change-of-mind returns, the
                  cost of sending the item back is the customer&apos;s
                  responsibility. Original delivery charges are not refundable
                  unless the item arrived faulty or incorrect.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-accent/30 bg-accent-soft/60 p-5 shadow-card sm:p-7">
              <h2 className="font-display text-2xl text-ink">
                Item arrived damaged or wrong?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Please tell us within 48 hours of delivery with a couple of
                clear photos of the item and its packaging. We will arrange a
                replacement or refund as quickly as possible — no need to worry
                about return delivery costs.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  Contact us
                </Link>
                <Link
                  href="/faq#returns-exchanges"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-brand/20 bg-white/70 px-5 text-sm font-semibold text-brand transition-colors hover:bg-white"
                >
                  Returns FAQ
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
