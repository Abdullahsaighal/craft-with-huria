import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";

export interface StoreSettings {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

const fallbackSettings: StoreSettings = {
  deliveryFee: siteConfig.deliveryFee,
  freeDeliveryThreshold: siteConfig.freeShippingThreshold,
};

interface StoreSettingsRow {
  delivery_fee: number | string | null;
  free_delivery_threshold: number | string | null;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("store-settings");

  if (!isSupabaseConfigured) {
    return fallbackSettings;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("delivery_fee, free_delivery_threshold")
      .eq("id", true)
      .maybeSingle();

    if (error) throw error;
    if (!data) return fallbackSettings;

    const row = data as StoreSettingsRow;
    const deliveryFee = Number(row.delivery_fee);
    const threshold = Number(row.free_delivery_threshold);

    return {
      deliveryFee:
        Number.isFinite(deliveryFee) && deliveryFee >= 0
          ? deliveryFee
          : fallbackSettings.deliveryFee,
      freeDeliveryThreshold:
        Number.isFinite(threshold) && threshold >= 0
          ? threshold
          : fallbackSettings.freeDeliveryThreshold,
    };
  } catch (error) {
    console.error(
      "[settings] Could not load store settings. Using site defaults instead.",
      error,
    );
    return fallbackSettings;
  }
}
