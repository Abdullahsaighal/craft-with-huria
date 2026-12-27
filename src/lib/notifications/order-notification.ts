import "server-only";

import { siteConfig } from "@/config/site";
import type { PlacedOrder } from "@/lib/checkout/types";
import type { OrderItemInput } from "@/lib/checkout/validation";
import { formatPrice } from "@/lib/format";
import { formatOrderDate, paymentMethodLabels } from "@/lib/orders/display";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";

interface ProductNameRow {
  id: string;
  name: string | null;
}

export interface OrderNotificationItem {
  name: string;
  quantity: number;
  color: string | null;
  size: string | null;
}

const requestTimeoutMs = 5000;
const whatsAppTextLimit = 1800;

function adminOrderUrl(orderNumber: string): string {
  const base = siteConfig.url.replace(/\/+$/, "");
  return `${base}/admin/orders?q=${encodeURIComponent(orderNumber)}`;
}

function formatFullAddress(order: PlacedOrder): string {
  return [
    order.addressLine1,
    order.addressLine2,
    order.city,
    order.province,
    order.postalCode,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

function formatVariant(item: OrderNotificationItem): string {
  const parts: string[] = [];
  if (item.color) parts.push(`Colour: ${item.color}`);
  if (item.size) parts.push(`Size: ${item.size}`);
  return parts.length > 0 ? ` (${parts.join(", ")})` : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

export function buildOrderNotificationText(
  order: PlacedOrder,
  items: OrderNotificationItem[],
): string {
  const lines: string[] = [];

  lines.push(`New order ${order.orderNumber}`);
  lines.push(`Placed: ${formatOrderDate(new Date().toISOString())}`);
  lines.push("");
  lines.push("Items:");

  for (const item of items) {
    lines.push(`- ${item.quantity} x ${item.name}${formatVariant(item)}`);
  }

  lines.push("");
  lines.push(`Subtotal: ${formatPrice(order.subtotal)}`);

  if (order.discountAmount > 0) {
    lines.push(
      `Discount${order.couponCode ? ` (${order.couponCode})` : ""}: -${formatPrice(order.discountAmount)}`,
    );
  }

  lines.push(`Delivery: ${formatPrice(order.deliveryFee)}`);
  lines.push(`Total: ${formatPrice(order.total)}`);
  lines.push(`Payment: ${paymentMethodLabels[order.paymentMethod]} (pending)`);
  lines.push("");
  lines.push(`Customer: ${order.customerName}`);
  lines.push(`Phone: ${order.customerPhone}`);

  if (order.customerEmail) {
    lines.push(`Email: ${order.customerEmail}`);
  }

  lines.push(`Address: ${formatFullAddress(order)}`);

  if (order.notes) {
    lines.push(`Notes: ${order.notes}`);
  }

  lines.push("");
  lines.push(`View in admin: ${adminOrderUrl(order.orderNumber)}`);

  return lines.join("\n");
}

export function buildOrderNotificationHtml(
  order: PlacedOrder,
  items: OrderNotificationItem[],
): string {
  const itemRows = items
    .map(
      (item) =>
        `<li>${item.quantity} x ${escapeHtml(item.name)}${escapeHtml(formatVariant(item))}</li>`,
    )
    .join("");

  const discountRow =
    order.discountAmount > 0
      ? `<tr><td style="padding:2px 0;">Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</td><td style="text-align:right;">-${escapeHtml(formatPrice(order.discountAmount))}</td></tr>`
      : "";

  const emailRow = order.customerEmail
    ? `<br />Email: ${escapeHtml(order.customerEmail)}`
    : "";
  const notesRow = order.notes
    ? `<p style="margin:12px 0 0;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>`
    : "";

  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#1c2321;">
<p style="margin:0 0 4px;"><strong>New order ${escapeHtml(order.orderNumber)}</strong></p>
<p style="margin:0 0 12px;color:#555;">Placed: ${escapeHtml(formatOrderDate(new Date().toISOString()))}</p>
<p style="margin:0 0 4px;"><strong>Items</strong></p>
<ul style="margin:0 0 12px;padding-left:20px;">${itemRows}</ul>
<table style="border-collapse:collapse;min-width:220px;">
<tr><td style="padding:2px 0;">Subtotal</td><td style="text-align:right;">${escapeHtml(formatPrice(order.subtotal))}</td></tr>
${discountRow}
<tr><td style="padding:2px 0;">Delivery</td><td style="text-align:right;">${escapeHtml(formatPrice(order.deliveryFee))}</td></tr>
<tr><td style="padding:2px 0;"><strong>Total</strong></td><td style="text-align:right;"><strong>${escapeHtml(formatPrice(order.total))}</strong></td></tr>
</table>
<p style="margin:12px 0 0;"><strong>Payment:</strong> ${escapeHtml(paymentMethodLabels[order.paymentMethod])} (pending)</p>
<p style="margin:12px 0 0;"><strong>Customer:</strong> ${escapeHtml(order.customerName)}<br />Phone: ${escapeHtml(order.customerPhone)}${emailRow}<br />Address: ${escapeHtml(formatFullAddress(order))}</p>
${notesRow}
<p style="margin:16px 0 0;"><a href="${escapeHtml(adminOrderUrl(order.orderNumber))}">View order in admin panel</a></p>
</div>`;
}

function getEmailRecipients(): string[] {
  return (process.env.ORDER_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

async function sendEmailNotification(input: {
  subject: string;
  text: string;
  html: string;
  replyTo: string | null;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    return;
  }

  const recipients = getEmailRecipients();

  if (recipients.length === 0) {
    console.error(
      "[notify] RESEND_API_KEY is set but ORDER_NOTIFY_EMAIL is missing; skipping email alert.",
    );
    return;
  }

  const from =
    process.env.ORDER_NOTIFY_FROM?.trim() ||
    `${siteConfig.name} <onboarding@resend.dev>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: recipients,
      subject: input.subject,
      text: input.text,
      html: input.html,
      ...(input.replyTo ? { reply_to: input.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(requestTimeoutMs),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `Resend responded ${response.status}: ${body.slice(0, 300)}`,
    );
  }
}

function normalizeWhatsAppPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("0")) {
    digits = `92${digits.slice(1)}`;
  }

  return digits;
}

async function sendWhatsAppNotification(text: string): Promise<void> {
  const apiKey = process.env.WHATSAPP_CALLMEBOT_APIKEY?.trim();

  if (!apiKey) {
    return;
  }

  const phone = normalizeWhatsAppPhone(
    process.env.WHATSAPP_NOTIFY_PHONE?.trim() || siteConfig.whatsapp.number,
  );

  if (!phone) {
    console.error(
      "[notify] WhatsApp alert skipped: no valid notification phone number.",
    );
    return;
  }

  const message =
    text.length > whatsAppTextLimit
      ? `${text.slice(0, whatsAppTextLimit - 3)}...`
      : text;

  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: "GET",
    signal: AbortSignal.timeout(requestTimeoutMs),
    cache: "no-store",
  });
  const body = await response.text().catch(() => "");

  if (!response.ok || /error|invalid|not allowed/i.test(body)) {
    throw new Error(
      `CallMeBot responded ${response.status}: ${body.slice(0, 300)}`,
    );
  }
}

async function loadProductNames(
  items: OrderItemInput[],
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  const ids = Array.from(new Set(items.map((item) => item.productId)));

  if (ids.length === 0 || !isSupabaseConfigured) {
    return names;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, name")
      .in("id", ids);

    if (error) {
      console.error(
        "[notify] Could not load product names for order alert:",
        error.message,
      );
      return names;
    }

    for (const row of (data ?? []) as ProductNameRow[]) {
      if (
        typeof row.id === "string" &&
        typeof row.name === "string" &&
        row.name.trim()
      ) {
        names.set(row.id, row.name.trim());
      }
    }
  } catch (error) {
    console.error("[notify] Product name lookup failed:", error);
  }

  return names;
}

export async function notifyNewOrder(
  order: PlacedOrder,
  items: OrderItemInput[],
): Promise<void> {
  try {
    const names = await loadProductNames(items);
    const notificationItems: OrderNotificationItem[] = items.map((item) => ({
      name: names.get(item.productId) ?? "Product",
      quantity: item.quantity,
      color: item.color,
      size: item.size,
    }));

    const text = buildOrderNotificationText(order, notificationItems);
    const html = buildOrderNotificationHtml(order, notificationItems);
    const subject = `New order ${order.orderNumber} - ${formatPrice(order.total)}`;
    const tasks: Promise<void>[] = [];

    if (process.env.RESEND_API_KEY?.trim()) {
      tasks.push(
        sendEmailNotification({
          subject,
          text,
          html,
          replyTo: order.customerEmail || null,
        }),
      );
    }

    if (process.env.WHATSAPP_CALLMEBOT_APIKEY?.trim()) {
      tasks.push(sendWhatsAppNotification(text));
    }

    if (tasks.length === 0) {
      return;
    }

    const results = await Promise.allSettled(tasks);

    for (const result of results) {
      if (result.status === "rejected") {
        console.error(
          "[notify] Order notification failed:",
          result.reason instanceof Error ? result.reason.message : result.reason,
        );
      }
    }
  } catch (error) {
    console.error("[notify] Order notification unexpected error:", error);
  }
}
