import type { Metadata } from "next";
import { CategoryGrid } from "@/components/home/category-grid";
import { CustomerLove } from "@/components/home/customer-love";
import { EditorialBand } from "@/components/home/editorial-band";
import { HelpBanner } from "@/components/home/help-banner";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { MarqueeRibbon } from "@/components/home/marquee-ribbon";
import { OccasionStrip } from "@/components/home/occasion-strip";
import { ProductSection } from "@/components/home/product-section";
import { TrustBar } from "@/components/home/trust-bar";
import { JsonLd } from "@/components/ui/json-ld";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { getStorefrontReviews } from "@/lib/reviews/get-storefront-reviews";
import { getStoreSettings } from "@/lib/settings/store-settings";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [
    { products, categories },
    settings,
    { reviews: storefrontReviews, summary: storefrontReviewSummary },
  ] = await Promise.all([
    getCatalog(),
    getStoreSettings(),
    getStorefrontReviews(),
  ]);

  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${baseUrl}/#store`,
        name: siteConfig.name,
        url: baseUrl,
        description: siteConfig.description,
        email: siteConfig.contact.email,
        telephone: siteConfig.contact.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Karachi",
          addressRegion: "Sindh",
          addressCountry: "PK",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: siteConfig.name,
        inLanguage: "en-PK",
        publisher: { "@id": `${baseUrl}/#store` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${baseUrl}/shop?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  const featured = products
    .filter((product) => product.isFeatured)
    .slice(0, 4);
  const newArrivals = products
    .filter((product) => product.isNew)
    .slice(0, 4);
  const bestSellers = products
    .filter((product) => product.isBestSeller)
    .slice(0, 4);
  const heroProduct =
    products.find(
      (product) => product.isFeatured && product.images.length > 0,
    ) ??
    products.find((product) => product.images.length > 0) ??
    products[0] ??
    null;

  return (
    <>
      <JsonLd data={homeJsonLd} />
      <Hero
        product={heroProduct}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
        deliveryFee={settings.deliveryFee}
      />
      <TrustBar
        deliveryFee={settings.deliveryFee}
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
      />
      <MarqueeRibbon
        freeDeliveryThreshold={settings.freeDeliveryThreshold}
      />
      {categories.length > 0 ? (
        <CategoryGrid categories={categories} products={products} />
      ) : null}
      <OccasionStrip />
      {featured.length > 0 ? (
        <ProductSection
          id="featured"
          tone="white"
          eyebrow="Featured picks"
          title="Gifts they'll remember"
          description="Handpicked hampers, bouquets and keepsakes — our most-loved picks for birthdays, weddings and every special moment."
          products={featured}
          href="/shop"
          linkLabel="View all gifts"
        />
      ) : null}
      <EditorialBand />
      {newArrivals.length > 0 ? (
        <ProductSection
          id="new-arrivals"
          tone="sand"
          eyebrow="Just landed"
          title="New arrivals"
          description="Freshly crafted gifts and seasonal surprises, ready to make someone's day."
          products={newArrivals}
          href="/shop?sort=new"
          linkLabel="See what's new"
        />
      ) : null}
      {bestSellers.length > 0 ? (
        <ProductSection
          id="best-sellers"
          tone="white"
          eyebrow="Most loved"
          title="Best sellers"
          description="The gifts our customers order again and again — tried, loved and gift-ready."
          products={bestSellers}
          href="/shop?sort=best-selling"
          linkLabel="Shop best sellers"
        />
      ) : null}
      <CustomerLove
        reviews={storefrontReviews}
        summary={storefrontReviewSummary}
      />
      <HowItWorks />
      <HelpBanner />
    </>
  );
}
