import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  CreditCard,
  ImageIcon,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  User,
} from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/status-badge";
import { adminCardClass } from "@/components/admin/form-styles";
import { getOrderById } from "@/lib/admin/data";
import { formatAdminDateTime } from "@/lib/admin/format";
import { formatPrice } from "@/lib/format";
import {
  orderStatusHeadlines,
  orderStatusLabels,
  paymentMethodLabels,
  paymentStatusLabels,
} from "@/lib/orders/display";

export const metadata: Metadata = {
  title: "Order details",
};

export default function AdminOrderDetailPage({
  params,
}: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}

async function OrderDetailContent({
  params,
}: Pick<PageProps<"/admin/orders/[id]">, "params">) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const addressLines = [
    order.addressLine1,
    order.addressLine2,
    [order.city, order.province].filter(Boolean).join(", "),
    [order.postalCode, order.country].filter(Boolean).join(" "),
  ].filter((line): line is string => Boolean(line && line.trim()));

  return (
    <div>
      <AdminPageHeading
        title={order.orderNumber}
        description={`Placed ${formatAdminDateTime(order.createdAt)} · ${totalItems} ${
          totalItems === 1 ? "item" : "items"
        }`}
        backHref="/admin/orders"
        backLabel="Back to orders"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge
              status={order.orderStatus}
              label={
                order.orderStatus === "pending"
                  ? "Pending"
                  : orderStatusLabels[order.orderStatus]
              }
            />
            <PaymentStatusBadge
              status={order.paymentStatus}
              label={paymentStatusLabels[order.paymentStatus]}
            />
          </div>
        }
      />

      <div className="mt-6 rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink-soft shadow-sm">
        <span className="font-semibold text-ink">
          {orderStatusHeadlines[order.orderStatus]}
        </span>{" "}
        — this is what the customer sees on the tracking page for this status.
        Last updated {formatAdminDateTime(order.updatedAt)}.
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className={`${adminCardClass} overflow-hidden`}>
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <Package aria-hidden="true" className="h-4 w-4 text-brand" />
              <h2 className="text-base font-semibold text-ink">
                Items ({order.items.length})
              </h2>
            </div>

            <ul className="divide-y divide-line/70">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 px-5 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-sand-light">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="64px"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-ink-soft/50">
                        <ImageIcon aria-hidden="true" className="h-5 w-5" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        {item.productSlug ? (
                          <Link
                            href={`/product/${item.productSlug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-ink hover:text-brand"
                          >
                            {item.productName}
                          </Link>
                        ) : (
                          <p className="font-medium text-ink">
                            {item.productName}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-ink-soft">
                          {formatPrice(item.unitPrice)} × {item.quantity}
                        </p>
                        {item.selectedSize || item.selectedColor ? (
                          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                            {item.selectedSize ? (
                              <span className="rounded-full bg-sand px-2 py-0.5 font-medium text-ink">
                                Size: {item.selectedSize}
                              </span>
                            ) : null}
                            {item.selectedColor ? (
                              <span className="rounded-full bg-sand px-2 py-0.5 font-medium text-ink">
                                Colour: {item.selectedColor}
                              </span>
                            ) : null}
                          </p>
                        ) : null}
                      </div>
                      <p className="whitespace-nowrap text-sm font-semibold text-ink">
                        {formatPrice(item.lineTotal)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line bg-sand-light/50 px-5 py-4">
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-medium text-ink">
                    {formatPrice(order.subtotal)}
                  </dd>
                </div>
                {order.discountAmount > 0 ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-ink-soft">
                      Discount
                      {order.couponCode ? ` (${order.couponCode})` : ""}
                    </dt>
                    <dd className="font-medium text-success">
                      − {formatPrice(order.discountAmount)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">
                    Delivery
                    {order.deliveryFee === 0 ? " (free)" : ""}
                  </dt>
                  <dd className="font-medium text-ink">
                    {order.deliveryFee === 0
                      ? formatPrice(0)
                      : formatPrice(order.deliveryFee)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
                  <dt className="font-semibold text-ink">Total</dt>
                  <dd className="text-base font-semibold text-ink">
                    {formatPrice(order.total)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {order.notes ? (
            <section className={`${adminCardClass} p-5 sm:p-6`}>
              <div className="flex items-center gap-2">
                <MessageSquareText aria-hidden="true" className="h-4 w-4 text-brand" />
                <h2 className="text-base font-semibold text-ink">
                  Customer notes
                </h2>
              </div>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-sand-light/60 px-4 py-3 text-sm leading-relaxed text-ink">
                {order.notes}
              </p>
            </section>
          ) : null}
        </div>

        <div className="space-y-6">
          <OrderStatusForm
            orderId={order.id}
            initialOrderStatus={order.orderStatus}
            initialPaymentStatus={order.paymentStatus}
          />

          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <div className="flex items-center gap-2">
              <User aria-hidden="true" className="h-4 w-4 text-brand" />
              <h2 className="text-base font-semibold text-ink">Customer</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Name
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {order.customerName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Phone
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-accent-dark"
                  >
                    <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                    {order.customerPhone}
                  </a>
                </dd>
              </div>
              {order.customerEmail ? (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-ink-soft">
                    Email
                  </dt>
                  <dd className="mt-0.5 break-all">
                    <a
                      href={`mailto:${order.customerEmail}`}
                      className="font-medium text-brand hover:text-accent-dark"
                    >
                      {order.customerEmail}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <div className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="h-4 w-4 text-brand" />
              <h2 className="text-base font-semibold text-ink">
                Delivery address
              </h2>
            </div>
            <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-ink">
              {addressLines.map((line, index) => (
                <p key={`${line}-${index}`}>{line}</p>
              ))}
            </address>
          </section>

          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <div className="flex items-center gap-2">
              <CreditCard aria-hidden="true" className="h-4 w-4 text-brand" />
              <h2 className="text-base font-semibold text-ink">Payment</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">Method</dt>
                <dd className="font-medium text-ink">
                  {paymentMethodLabels[order.paymentMethod]}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">Payment status</dt>
                <dd>
                  <PaymentStatusBadge
                    status={order.paymentStatus}
                    label={paymentStatusLabels[order.paymentStatus]}
                  />
                </dd>
              </div>
            </dl>
            {order.paymentMethod === "bank_transfer" &&
            order.paymentStatus === "pending" ? (
              <p className="mt-4 rounded-xl bg-accent-soft/70 px-4 py-3 text-xs leading-relaxed text-accent-dark">
                Bank transfer orders stay payment pending until you confirm the
                transfer in your bank account. Mark the payment as paid once
                received.
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
