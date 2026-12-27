import type { ReactNode } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Landmark,
  MessageCircle,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import {
  ADVANCE_PAYMENT_PERCENT,
  getAdvancePaymentAmount,
  getRemainingPaymentAmount,
} from "@/lib/payments/advance";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type { OrderDetails } from "@/types/orders";

const panelStyles: Record<string, string> = {
  accent: "border-accent/25 bg-accent-soft/60",
  brand: "border-brand/15 bg-brand-soft/50",
  success: "border-success/25 bg-success/5",
  neutral: "border-line bg-white",
  danger: "border-danger/25 bg-danger/5",
};

export function OrderPaymentPanel({ order }: { order: OrderDetails }) {
  const bank = siteConfig.bankTransfer;
  const bankConfigured = Boolean(
    bank.bankName.trim() && bank.accountNumber.trim(),
  );
  const isBank = order.paymentMethod === "bank_transfer";
  const isCancelled = order.orderStatus === "cancelled";
  const isPaid = order.paymentStatus === "paid";
  const isRefunded = order.paymentStatus === "refunded";
  const isFailed = order.paymentStatus === "failed";
  const total = formatPrice(order.total);
  const advanceAmount = getAdvancePaymentAmount(order.total);
  const remainingAmount = getRemainingPaymentAmount(order.total);
  const advance = formatPrice(advanceAmount);
  const remaining = formatPrice(remainingAmount);

  let tone: keyof typeof panelStyles = "brand";
  let title = `Pay ${ADVANCE_PAYMENT_PERCENT}% advance to confirm`;
  let Icon = Banknote;
  let ctaLabel = "Send advance on WhatsApp";
  let whatsappMessage = `Hello ${siteConfig.name}, I placed order ${order.orderNumber} (total ${total}) and want to pay the ${ADVANCE_PAYMENT_PERCENT}% advance of ${advance}.`;
  let body: ReactNode;

  if (isCancelled) {
    tone = "neutral";
    title = "Payment";
    Icon = XCircle;
    whatsappMessage = `Hello ${siteConfig.name}, I have a question about my cancelled order ${order.orderNumber}.`;
    body = (
      <>
        <p>
          This order was cancelled, so there is no payment to make for it.
        </p>
        {order.paymentStatus === "paid" ? (
          <p>
            If you have already paid, our team will contact you about your
            refund. You can also message us on WhatsApp with your order number.
          </p>
        ) : order.paymentStatus === "refunded" ? (
          <p>
            The payment of <span className="font-semibold">{total}</span> for
            this order has been marked as refunded. Message us on WhatsApp if
            you have any questions about the refund timeline.
          </p>
        ) : null}
      </>
    );
  } else if (isRefunded) {
    tone = "neutral";
    title = "Payment refunded";
    Icon = AlertCircle;
    whatsappMessage = `Hello ${siteConfig.name}, I have a question about the refund for order ${order.orderNumber}.`;
    body = (
      <p>
        The payment of <span className="font-semibold">{total}</span> for order{" "}
        <span className="font-semibold">{order.orderNumber}</span> has been
        marked as refunded. If you have any questions about the refund
        timeline, message us on WhatsApp.
      </p>
    );
  } else if (isPaid) {
    tone = "success";
    title = isBank ? "Bank transfer received" : "Payment received";
    Icon = CheckCircle2;
    body = (
      <>
        <p>
          We have received{" "}
          <span className="font-semibold">{total}</span> for order{" "}
          <span className="font-semibold">{order.orderNumber}</span>. No
          further payment is needed.
        </p>
        <p>
          {isBank
            ? "Your transfer is confirmed and your order is being prepared."
            : "Thank you for paying on delivery."}
        </p>
      </>
    );
  } else if (isBank) {
    tone = "accent";
    title = `Pay ${ADVANCE_PAYMENT_PERCENT}% advance to confirm`;
    Icon = Landmark;
    ctaLabel = "Send advance receipt on WhatsApp";
    whatsappMessage = `Hello ${siteConfig.name}, I placed order ${order.orderNumber} (total ${total}) and want to pay the ${ADVANCE_PAYMENT_PERCENT}% advance of ${advance}.`;
    body = (
      <>
        {isFailed ? (
          <p>
            Your previous payment attempt was not completed. You can send the
            advance using the details below.
          </p>
        ) : null}
        <p>
          To confirm order{" "}
          <span className="font-semibold">{order.orderNumber}</span>, send a{" "}
          {ADVANCE_PAYMENT_PERCENT}% advance of{" "}
          <span className="font-semibold">{advance}</span> (total{" "}
          {total}). The remaining{" "}
          <span className="font-semibold">{remaining}</span> can be paid on
          delivery or by bank transfer.
        </p>
        {bankConfigured ? (
          <dl className="grid gap-2 rounded-2xl border border-accent/20 bg-white/70 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-soft">Bank</dt>
              <dd className="font-semibold text-ink">{bank.bankName}</dd>
            </div>
            {bank.accountTitle ? (
              <div>
                <dt className="text-xs text-ink-soft">Account title</dt>
                <dd className="font-semibold text-ink">
                  {bank.accountTitle}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs text-ink-soft">Account number</dt>
              <dd className="break-all font-mono text-sm font-semibold text-ink">
                {bank.accountNumber}
              </dd>
            </div>
            {bank.iban ? (
              <div>
                <dt className="text-xs text-ink-soft">IBAN</dt>
                <dd className="break-all font-mono text-sm font-semibold text-ink">
                  {bank.iban}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : (
          <p>
            Message us on WhatsApp and our team will share Easypaisa, JazzCash
            or bank transfer details for your advance payment.
          </p>
        )}
        <p>
          Send the advance receipt on WhatsApp with your order number. Your
          order is confirmed once the advance is received.
        </p>
      </>
    );
  } else if (isFailed) {
    tone = "danger";
    title = "Payment not completed";
    Icon = AlertCircle;
    whatsappMessage = `Hello ${siteConfig.name}, I have a question about payment for order ${order.orderNumber} (${total}).`;
    body = (
      <p>
        We could not collect the payment of{" "}
        <span className="font-semibold">{total}</span> for order{" "}
        <span className="font-semibold">{order.orderNumber}</span>. Please
        message us on WhatsApp so we can help you complete it.
      </p>
    );
  } else {
    tone = "brand";
    title = `Pay ${ADVANCE_PAYMENT_PERCENT}% advance to confirm`;
    Icon = Banknote;
    body = (
      <>
        <p>
          Your order is confirmed once we receive a{" "}
          {ADVANCE_PAYMENT_PERCENT}% advance of{" "}
          <span className="font-semibold">{advance}</span> (total {total}) for
          order <span className="font-semibold">{order.orderNumber}</span>. Our
          team will share Easypaisa, JazzCash or bank transfer details with you
          on WhatsApp at <span className="font-semibold">{order.customerPhone}</span>.
        </p>
        <p>
          Send the payment receipt on WhatsApp to confirm your order. The
          remaining <span className="font-semibold">{remaining}</span> is paid
          in cash when your order arrives.
        </p>
      </>
    );
  }

  const iconClass =
    tone === "success"
      ? "text-success"
      : tone === "danger"
        ? "text-danger"
        : tone === "neutral"
          ? "text-ink-soft"
          : tone === "accent"
            ? "text-accent-dark"
            : "text-brand";

  return (
    <section
      aria-labelledby="order-payment-heading"
      className={`rounded-3xl border p-5 sm:p-6 ${panelStyles[tone]}`}
    >
      <h3
        id="order-payment-heading"
        className="flex items-center gap-2 font-display text-xl text-ink"
      >
        <Icon aria-hidden="true" className={`h-5 w-5 ${iconClass}`} />
        {title}
      </h3>

      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink">
        {body}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a
          href={getWhatsAppUrl(whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          {ctaLabel}
        </a>
        {isBank && !isCancelled && !isPaid && !isRefunded ? (
          <p className="flex items-center gap-1.5 text-xs text-ink-soft">
            <Truck aria-hidden="true" className="h-4 w-4 text-brand" />
            We dispatch after payment is confirmed.
          </p>
        ) : null}
        {isPaid && !isCancelled ? (
          <p className="flex items-center gap-1.5 text-xs text-ink-soft">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-success" />
            No further payment is needed.
          </p>
        ) : null}
      </div>
    </section>
  );
}
