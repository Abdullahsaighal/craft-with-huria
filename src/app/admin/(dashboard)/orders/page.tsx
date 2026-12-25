import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Search, SearchX, ShoppingBag } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import {
  adminCardClass,
  adminInputClass,
  adminSecondaryButton,
  adminSmallButton,
} from "@/components/admin/form-styles";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import { listOrders } from "@/lib/admin/data";
import { formatAdminDateTime } from "@/lib/admin/format";
import { sanitizeSearchQuery } from "@/lib/admin/validation";
import { formatPrice } from "@/lib/format";
import { orderStatusLabels, paymentMethodLabels } from "@/lib/orders/display";
import { orderStatuses, type OrderStatus } from "@/types/orders";
import type { AdminOrderSummary, OrderFilter } from "@/types/admin";

export const metadata: Metadata = {
  title: "Orders",
};

const filterTabs: { value: OrderFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...orderStatuses.map((status) => ({
    value: status as OrderFilter,
    label: status === "pending" ? "Pending" : orderStatusLabels[status],
  })),
];

function parseStatusParam(value: string | string[] | undefined): OrderFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" &&
    (orderStatuses as readonly string[]).includes(raw)
    ? (raw as OrderStatus)
    : "all";
}

function ordersHref(status: OrderFilter, q: string): string {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/admin/orders?${query}` : "/admin/orders";
}

export default function AdminOrdersPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersContent({
  searchParams,
}: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = parseStatusParam(rawStatus);
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = sanitizeSearchQuery(rawQuery);

  const { orders, counts } = await listOrders({ status, q });
  const totalOrders = counts.all;
  const hasFilters = Boolean(q) || status !== "all";

  return (
    <div>
      <AdminPageHeading
        title="Orders"
        description="Track orders, update their status and manage payments."
      />

      <div className="mt-6 flex flex-wrap gap-2" role="navigation" aria-label="Filter orders by status">
        {filterTabs.map((tab) => {
          const active = status === tab.value;
          return (
            <Link
              key={tab.value}
              href={ordersHref(tab.value, q)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-ink hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                  active ? "bg-white/20 text-white" : "bg-sand text-ink-soft"
                }`}
              >
                {counts[tab.value]}
              </span>
            </Link>
          );
        })}
      </div>

      <form
        method="get"
        action="/admin/orders"
        role="search"
        className={`${adminCardClass} mt-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-end`}
      >
        {status !== "all" ? (
          <input type="hidden" name="status" value={status} />
        ) : null}
        <div className="flex-1">
          <label htmlFor="orders-search" className="mb-1.5 block text-sm font-medium text-ink">
            Search orders
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            />
            <input
              id="orders-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Order number, name, phone or email"
              maxLength={60}
              className={`${adminInputClass(false)} pl-10`}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" className={`${adminSecondaryButton} flex-1 sm:flex-none`}>
            Search
          </button>
          {hasFilters ? (
            <Link href="/admin/orders" className={`${adminSmallButton} h-11 px-4`}>
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <p className="mt-5 text-sm text-ink-soft" aria-live="polite">
        {q ? (
          <>
            Showing <span className="font-semibold text-ink">{orders.length}</span>{" "}
            {orders.length === 1 ? "order" : "orders"} matching &ldquo;{q}&rdquo;
            {status !== "all" ? ` in ${orderStatusLabels[status]}` : ""}.
          </>
        ) : (
          <>
            <span className="font-semibold text-ink">{orders.length}</span>{" "}
            {status === "all"
              ? `${totalOrders === 1 ? "order" : "orders"} in total`
              : `${orders.length === 1 ? "order" : "orders"} with status “${
                  status === "pending" ? "Pending" : orderStatusLabels[status]
                }`}
            .
          </>
        )}
      </p>

      {totalOrders === 0 ? (
        <div className={`${adminCardClass} mt-4 px-5 py-12 text-center`}>
          <ShoppingBag aria-hidden="true" className="mx-auto h-9 w-9 text-ink-soft/50" />
          <h2 className="mt-3 text-base font-semibold text-ink">No orders yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            Orders will appear here as soon as customers complete checkout.
            You&apos;ll be able to update their status and payment details.
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className={`${adminCardClass} mt-4 px-5 py-12 text-center`}>
          <SearchX aria-hidden="true" className="mx-auto h-9 w-9 text-ink-soft/50" />
          <h2 className="mt-3 text-base font-semibold text-ink">
            No matching orders
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
            Try a different search term or another status tab.
          </p>
          <Link href="/admin/orders" className={`${adminSecondaryButton} mt-5`}>
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          <div className={`${adminCardClass} mt-4 hidden overflow-hidden lg:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-sand-light/60 text-xs uppercase tracking-wider text-ink-soft">
                    <th scope="col" className="px-5 py-3 font-semibold">Order</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Customer</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Items</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Total</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Payment</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Order status</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-line/70 last:border-b-0">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-brand hover:text-accent-dark"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 whitespace-nowrap text-xs text-ink-soft">
                          {formatAdminDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">{order.customerName}</p>
                        <p className="text-xs text-ink-soft">{order.customerPhone}</p>
                      </td>
                      <td className="px-3 py-3 text-ink-soft">
                        {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-ink">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs text-ink-soft">
                          {paymentMethodLabels[order.paymentMethod]}
                        </p>
                        <div className="mt-1">
                          <PaymentStatusBadge
                            status={order.paymentStatus}
                            label={
                              order.paymentStatus === "pending"
                                ? "Pending"
                                : order.paymentStatus === "paid"
                                  ? "Paid"
                                  : order.paymentStatus === "failed"
                                    ? "Failed"
                                    : "Refunded"
                            }
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <OrderStatusBadge
                          status={order.orderStatus}
                          label={
                            order.orderStatus === "pending"
                              ? "Pending"
                              : orderStatusLabels[order.orderStatus]
                          }
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className={adminSmallButton}
                          aria-label={`View order ${order.orderNumber}`}
                        >
                          View
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="mt-4 space-y-3 lg:hidden">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: AdminOrderSummary }) {
  return (
    <li className={`${adminCardClass} p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/admin/orders/${order.id}`}
            className="font-semibold text-brand hover:text-accent-dark"
          >
            {order.orderNumber}
          </Link>
          <p className="mt-0.5 text-xs text-ink-soft">
            {formatAdminDateTime(order.createdAt)}
          </p>
        </div>
        <p className="whitespace-nowrap text-sm font-semibold text-ink">
          {formatPrice(order.total)}
        </p>
      </div>

      <div className="mt-3 border-t border-line/70 pt-3">
        <p className="text-sm font-medium text-ink">{order.customerName}</p>
        <p className="text-xs text-ink-soft">
          {order.customerPhone} · {order.itemCount}{" "}
          {order.itemCount === 1 ? "item" : "items"} ·{" "}
          {paymentMethodLabels[order.paymentMethod]}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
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
            label={
              order.paymentStatus === "pending"
                ? "Pending"
                : order.paymentStatus === "paid"
                  ? "Paid"
                  : order.paymentStatus === "failed"
                    ? "Failed"
                    : "Refunded"
            }
          />
        </div>
      </div>

      <Link
        href={`/admin/orders/${order.id}`}
        className={`${adminSecondaryButton} mt-3 w-full`}
      >
        View order
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </li>
  );
}
