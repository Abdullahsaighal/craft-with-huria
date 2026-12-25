import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-sand text-ink-soft",
  brand: "bg-brand-soft text-brand",
  success: "bg-success/10 text-success",
  warning: "bg-accent-soft text-accent-dark",
  danger: "bg-danger/10 text-danger",
};

export function AdminBadge({
  tone = "neutral",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

const orderStatusTones: Record<string, BadgeTone> = {
  pending: "warning",
  confirmed: "brand",
  processing: "brand",
  shipped: "brand",
  delivered: "success",
  cancelled: "danger",
};

const paymentStatusTones: Record<string, BadgeTone> = {
  pending: "warning",
  paid: "success",
  failed: "danger",
  refunded: "neutral",
};

export function OrderStatusBadge({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  return (
    <AdminBadge tone={orderStatusTones[status] ?? "neutral"}>{label}</AdminBadge>
  );
}

export function PaymentStatusBadge({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  return (
    <AdminBadge tone={paymentStatusTones[status] ?? "neutral"}>
      {label}
    </AdminBadge>
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <AdminBadge tone={active ? "success" : "neutral"}>
      {active ? "Active" : "Inactive"}
    </AdminBadge>
  );
}
