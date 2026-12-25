import { RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

interface TrustBarProps {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

export function TrustBar({
  deliveryFee,
  freeDeliveryThreshold,
}: TrustBarProps) {
  const freeOnAll = freeDeliveryThreshold <= 0 || deliveryFee <= 0;
  const items = [
    {
      icon: Truck,
      title: "Free delivery",
      text: freeOnAll
        ? "Free delivery on every order across Pakistan."
        : `On orders over ${formatPrice(
            freeDeliveryThreshold,
          )}. Flat ${formatPrice(deliveryFee)} below that.`,
    },
    {
      icon: Wallet,
      title: "Cash on Delivery",
      text: "Pay at your doorstep, or by bank transfer.",
    },
    {
      icon: RotateCcw,
      title: "Easy returns",
      text: `${siteConfig.returnWindowDays}-day return window on unused items.`,
    },
    {
      icon: ShieldCheck,
      title: "Secure checkout",
      text: "Prices and stock verified on our server.",
    },
  ];

  return (
    <section
      aria-label="Why shop with us"
      className="relative border-b border-line bg-white py-8 sm:py-10"
    >
      <div className="container-page grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.title}
            className="group flex items-start gap-3 rounded-2xl border border-line/70 bg-sand-light/60 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/20 hover:bg-white hover:shadow-card sm:gap-3.5 sm:p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-soft to-white text-brand ring-1 ring-brand/10 transition-transform duration-300 group-hover:scale-105">
              <item.icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-[13px]">
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
