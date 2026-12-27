import { Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

export function AnnouncementBar({
  deliveryFee,
  freeDeliveryThreshold,
}: {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}) {
  const freeOnAll = freeDeliveryThreshold <= 0 || deliveryFee <= 0;
  const freeDeliveryMessage = freeOnAll
    ? "Free delivery on every order"
    : `Free delivery on orders over ${formatPrice(freeDeliveryThreshold)}`;

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-brand-dark via-brand to-brand-dark bg-[length:200%_100%] text-sand-light animate-gradient">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots-light opacity-10"
      />
      <div className="container-page relative flex items-center justify-center gap-2 py-2 text-center text-xs font-medium tracking-wide sm:text-sm">
        <Truck
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-accent sm:h-4 sm:w-4"
        />
        <p>
          {freeDeliveryMessage}
          <span aria-hidden="true" className="mx-2 text-sand/50">
            •
          </span>
          <span className="hidden sm:inline">
            {siteConfig.advancePaymentPercent}% advance payment required · Cash
            on Delivery across {siteConfig.country}
          </span>
          <span className="sm:hidden">
            {siteConfig.advancePaymentPercent}% advance · Cash on Delivery
          </span>
        </p>
      </div>
    </div>
  );
}
