import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Clock,
  MessageSquareText,
  Package,
  Plus,
  ShoppingBag,
  Tags,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { AdminBadge, OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { adminCardClass, adminPrimaryButton, adminSecondaryButton } from "@/components/admin/form-styles";
import { getDashboardData } from "@/lib/admin/data";
import { formatAdminDateTime } from "@/lib/admin/format";
import { formatPrice } from "@/lib/format";
import { orderStatusLabels, paymentStatusLabels } from "@/lib/orders/display";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const data = await getDashboardData();

  const stats = [
    {
      label: "Total revenue",
      value: formatPrice(data.totalRevenue),
      hint: `This month: ${formatPrice(data.thisMonthRevenue)}`,
      icon: Wallet,
    },
    {
      label: "Orders",
      value: String(data.totalOrders),
      hint: `${data.openOrders} open · ${data.totalOrders - data.openOrders} closed/cancelled`,
      icon: ShoppingBag,
    },
    {
      label: "This month",
      value: `${data.thisMonthOrders} ${data.thisMonthOrders === 1 ? "order" : "orders"}`,
      hint: `Revenue: ${formatPrice(data.thisMonthRevenue)}`,
      icon: Clock,
    },
    {
      label: "Pending reviews",
      value: String(data.pendingReviews),
      hint: `${data.approvedReviews} approved`,
      icon: MessageSquareText,
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Admin
          </p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            A quick snapshot of your store&apos;s orders, revenue, stock and
            reviews.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/products/new" className={adminPrimaryButton}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add product
          </Link>
          <Link href="/admin/orders" className={adminSecondaryButton}>
            View orders
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${adminCardClass} p-5`}>
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                {stat.label}
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <stat.icon aria-hidden="true" className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 break-words font-display text-2xl text-ink sm:text-3xl">
              {stat.value}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              {stat.hint}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/products"
          className={`${adminCardClass} flex items-center justify-between gap-3 p-4 transition-colors hover:border-brand/40`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand text-brand">
              <Package aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Products</p>
              <p className="text-xs text-ink-soft">
                {data.activeProducts} active · {data.totalProducts} total
              </p>
            </div>
          </div>
          <ArrowRight aria-hidden="true" className="h-4 w-4 text-ink-soft" />
        </Link>

        <Link
          href="/admin/products?status=low-stock"
          className={`${adminCardClass} flex items-center justify-between gap-3 p-4 transition-colors hover:border-brand/40`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <TriangleAlert aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Low stock</p>
              <p className="text-xs text-ink-soft">
                {data.lowStockCount}{" "}
                {data.lowStockCount === 1 ? "product" : "products"} at 5 or fewer
              </p>
            </div>
          </div>
          <ArrowRight aria-hidden="true" className="h-4 w-4 text-ink-soft" />
        </Link>

        <Link
          href="/admin/categories"
          className={`${adminCardClass} flex items-center justify-between gap-3 p-4 transition-colors hover:border-brand/40`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand text-brand">
              <Tags aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Categories</p>
              <p className="text-xs text-ink-soft">
                {data.totalCategories}{" "}
                {data.totalCategories === 1 ? "category" : "categories"}
              </p>
            </div>
          </div>
          <ArrowRight aria-hidden="true" className="h-4 w-4 text-ink-soft" />
        </Link>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className={`${adminCardClass} min-w-0 overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Recent orders</h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Latest 5 orders across the store
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-accent-dark"
            >
              View all
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <ShoppingBag
                aria-hidden="true"
                className="mx-auto h-8 w-8 text-ink-soft/50"
              />
              <p className="mt-3 text-sm font-medium text-ink">
                No orders yet
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                New orders will appear here as soon as customers check out.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-sand-light/60 text-xs uppercase tracking-wider text-ink-soft">
                    <th scope="col" className="px-5 py-2.5 font-semibold">
                      Order
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Customer
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Total
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                      Placed
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-line/70 last:border-b-0"
                    >
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-brand hover:text-accent-dark"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {order.itemCount}{" "}
                          {order.itemCount === 1 ? "item" : "items"}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-ink-soft">
                          {order.customerPhone}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-ink">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <OrderStatusBadge
                            status={order.orderStatus}
                            label={orderStatusLabels[order.orderStatus]}
                          />
                          <PaymentStatusBadge
                            status={order.paymentStatus}
                            label={
                              paymentStatusLabels[order.paymentStatus]
                            }
                          />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right text-xs text-ink-soft">
                        {formatAdminDateTime(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className={`${adminCardClass} p-5`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink">Low stock</h2>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Active products with 5 or fewer in stock
                </p>
              </div>
              <Link
                href="/admin/products?status=low-stock"
                className="text-xs font-semibold text-brand hover:text-accent-dark"
              >
                Manage
              </Link>
            </div>

            {data.lowStockProducts.length === 0 ? (
              <p className="mt-4 rounded-xl bg-success/5 px-4 py-3 text-xs leading-relaxed text-success">
                Stock levels look healthy — no active product is at 5 or fewer.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {data.lowStockProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line/70 px-3.5 py-2.5"
                  >
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="min-w-0 truncate text-sm font-medium text-ink hover:text-brand"
                    >
                      {product.name}
                    </Link>
                    <AdminBadge
                      tone={
                        product.stock === 0
                          ? "danger"
                          : product.stock <= 2
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} left`}
                    </AdminBadge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${adminCardClass} p-5`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Reviews to approve
                </h2>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Customer reviews stay hidden until approved
                </p>
              </div>
              <Link
                href="/admin/reviews?status=pending"
                className="text-xs font-semibold text-brand hover:text-accent-dark"
              >
                Review
              </Link>
            </div>
            <p className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-3xl text-ink">
                {data.pendingReviews}
              </span>
              <span className="text-xs text-ink-soft">
                pending · {data.approvedReviews} approved
              </span>
            </p>
            <Link
              href="/admin/reviews?status=pending"
              className={`mt-4 w-full ${adminSecondaryButton}`}
            >
              <MessageSquareText aria-hidden="true" className="h-4 w-4" />
              {data.pendingReviews > 0
                ? "Approve or remove reviews"
                : "View reviews"}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
