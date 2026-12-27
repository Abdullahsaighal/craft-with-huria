import type { Metadata } from "next";
import { CheckoutPageContent } from "@/components/checkout/checkout-page-content";
import { getStoreSettings } from "@/lib/settings/store-settings";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your Craft with Huria order as a guest. A 50% advance payment is required to confirm your order, with the balance on delivery across Pakistan.",
  robots: { index: false, follow: true },
};

export default async function CheckoutPage() {
  const settings = await getStoreSettings();

  return (
    <CheckoutPageContent
      settings={settings}
      orderingEnabled={isSupabaseConfigured}
    />
  );
}
