import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { BackToTop } from "@/components/layout/back-to-top";
import { IntroSplash } from "@/components/layout/intro-splash";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { getStoreSettings } from "@/lib/settings/store-settings";

function HeaderFallback() {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 z-40 h-16 border-b border-line/80 bg-sand-light/90 lg:h-[72px]"
    />
  );
}

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ categories, products }, settings] = await Promise.all([
    getCatalog(),
    getStoreSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-sand-light">
      <IntroSplash />
      <ScrollProgress />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <AnnouncementBar
        deliveryFee={settings.deliveryFee}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
      />
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader categories={categories} products={products} />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppButton />
      <BackToTop />
      <CartDrawer
        deliveryFee={settings.deliveryFee}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
      />
    </div>
  );
}
