import type { Metadata } from "next";
import { CartPageContent } from "@/components/cart/cart-page-content";
import { getStoreSettings } from "@/lib/settings/store-settings";

export const metadata: Metadata = {
  title: "Your Cart",
  description:
    "Review the items in your Craft with Huria shopping cart before checkout.",
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  const settings = await getStoreSettings();

  return (
    <CartPageContent
      deliveryFee={settings.deliveryFee}
      freeDeliveryThreshold={settings.freeDeliveryThreshold}
    />
  );
}
