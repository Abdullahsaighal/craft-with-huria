import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { OrderPageSkeleton } from "@/components/orders/order-page-skeleton";
import { TrackOrderForm } from "@/components/orders/track-order-form";
import { normalizeOrderNumber } from "@/lib/orders/lookup";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Track Your Order",
  description:
    "Track your Craft with Huria order with your order number and the phone number or email used at checkout. See delivery progress and payment details.",
  path: "/track-order",
});

export default function TrackOrderPage({
  searchParams,
}: PageProps<"/track-order">) {
  return (
    <div>
      <section className="border-b border-line/70 bg-sand py-10 sm:py-12">
        <div className="container-page">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-ink-soft"
          >
            <Link href="/" className="transition-colors hover:text-brand">
              Home
            </Link>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            <span aria-current="page" className="text-ink">
              Track your order
            </span>
          </nav>
          <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
            Track your order
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Enter your order number and contact details to see the latest
            status of your delivery.
          </p>
        </div>
      </section>

      <section className="bg-sand-light py-8 sm:py-10">
        <div className="container-page">
          <Suspense fallback={<OrderPageSkeleton />}>
            <TrackOrderContent searchParams={searchParams} />
          </Suspense>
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
