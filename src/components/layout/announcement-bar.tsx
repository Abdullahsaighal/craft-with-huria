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
    <div className="bg-brand text-sand-light">
      <div className="container-page flex items-center justify-center gap-2 py-2 text-center text-xs font-medium tracking-wide sm:text-sm">
        <Truck aria-hidden="true" className="hidden h-4 w-4 shrink-0 sm:block" />
        <p>
          {freeDeliveryMessage}
          <span aria-hidden="true" className="mx-2 text-sand/50">
            •
          </span>
          <span className="hidden sm:inline">
            Cash on Delivery available across {siteConfig.country}
          </span>
          <span className="sm:hidden">Cash on Delivery available</span>
        </p>
      </div>
    </div>
  );
}
