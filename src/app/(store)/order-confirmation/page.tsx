import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ChevronRight,
  Clock,
  MessageCircle,
  SearchX,
  ShoppingBag,
} from "lucide-react";
import { OrderDetailsView } from "@/components/orders/order-details-view";
import { OrderPageSkeleton } from "@/components/orders/order-page-skeleton";
import { siteConfig } from "@/config/site";
import { getOrderForConfirmation } from "@/lib/orders/get-order";
import {
  isUuid,
  isValidOrderNumber,
  normalizeOrderNumber,
} from "@/lib/orders/lookup";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description:
    "View your Craft with Huria order details, delivery information and next steps.",
  robots: { index: false, follow: false },
};

export default function OrderConfirmationPage({
  searchParams,
}: PageProps<"/order-confirmation">) {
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
              Order confirmation
            </span>
          </nav>
          <h1 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
            Order confirmation
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Thank you for shopping with us. Here are your order details and what
            happens next.
          </p>
        </div>
      </section>

      <section className="bg-sand-light py-8 sm:py-10">
        <div className="container-page">
          <Suspense fallback={<OrderPageSkeleton />}>
            <OrderConfirmationContent searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

async function OrderConfirmationContent({
  searchParams,
}: Pick<PageProps<"/order-confirmation">, "searchParams">) {
  const params = await searchParams;
  const rawOrder = params.order;
  const rawToken = params.token;
  const orderNumber =
    typeof rawOrder === "string" ? normalizeOrderNumber(rawOrder) : "";
  const token = typeof rawToken === "string" ? rawToken.trim() : "";

  if (!orderNumber || !isUuid(token)) {
    return <NotFoundState orderNumber={orderNumber} />;
  }

  const result = await getOrderForConfirmation(orderNumber, token);

  if (result.status === "found") {
    return <OrderDetailsView order={result.order} variant="confirmation" />;
  }

  if (result.status === "unavailable") {
    return <UnavailableState />;
  }

  return <NotFoundState orderNumber={orderNumber} />;
}

function NotFoundState({ orderNumber }: { orderNumber: string }) {
  const trackHref = isValidOrderNumber(orderNumber)
    ? `/track-order?order=${encodeURIComponent(orderNumber)}`
    : "/track-order";

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-line bg-white px-6 py-12 text-center shadow-card sm:py-16">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
        <SearchX aria-hidden="true" className="h-7 w-7" />
      </span>
      <h2 className="mt-5 font-display text-2xl text-ink">
        We couldn&apos;t find that order
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
        This confirmation link may be incomplete or no longer valid. If you
        placed an order, you can look it up with your order number and the
        phone number or email you used at checkout.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={trackHref}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          <ShoppingBag aria-hidden="true" className="h-4 w-4" />
          Track your order
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
        >
          Continue shopping
        </Link>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-ink-soft">
        Need help?{" "}
        <a
          href={getWhatsAppUrl(
            `Hello ${siteConfig.name}, I need help with my order confirmation.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-whatsapp-dark underline-offset-2 hover:underline"
        >
          Chat on WhatsApp
        </a>
      </p>
    </div>
  );
}

function UnavailableState() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-line bg-white px-6 py-12 text-center shadow-card sm:py-16">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent-dark">
        <Clock aria-hidden="true" className="h-7 w-7" />
      </span>
      <h2 className="mt-5 font-display text-2xl text-ink">
        Order confirmation is temporarily unavailable
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
        We can&apos;t load your order details right now. If you just placed an
        order, please wait a moment and refresh this page. If the problem
        continues, message us on WhatsApp with your order number and we&apos;ll
        help you right away.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <a
          href={getWhatsAppUrl(
            `Hello ${siteConfig.name}, I need help with my order confirmation.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          Chat on WhatsApp
        </a>
        <Link
          href="/track-order"
          className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
        >
          Track an order
        </Link>
      </div>
    </div>
  );
}
