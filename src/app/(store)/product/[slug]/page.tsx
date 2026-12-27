import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ChevronRight,
  PackageCheck,
  RotateCcw,
  Truck,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { ProductDetailSkeleton } from "@/components/product/product-detail-skeleton";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchasePanel } from "@/components/product/product-purchase-panel";
import { ProductReviews } from "@/components/reviews/product-reviews";
import { StarRating } from "@/components/reviews/star-rating";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { formatPrice } from "@/lib/format";
import { getProductReviews } from "@/lib/reviews/get-reviews";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getStoreSettings } from "@/lib/settings/store-settings";
import type { Product } from "@/types/catalog";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalog();
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  }

  const image = product.images[0];
  const description =
    product.shortDescription || product.description.slice(0, 155);

  return buildMetadata({
    title: product.name,
    description,
    path: `/product/${product.slug}`,
    image: image
      ? { url: image.url, alt: image.alt || product.name }
      : undefined,
  });
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

function getRelatedProducts(
  products: Product[],
  current: Product,
  limit = 4,
): Product[] {
  const others = products.filter((product) => product.id !== current.id);
  const sameCategory = others.filter(
    (product) => product.categorySlug === current.categorySlug,
  );
  const rest = others.filter(
    (product) => product.categorySlug !== current.categorySlug,
  );

  return [...sameCategory, ...rest].slice(0, limit);
}

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

async function ProductDetail({
  params,
}: Pick<PageProps<"/product/[slug]">, "params">) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const related = getRelatedProducts(products, product);
  const [{ reviews, summary }, settings] = await Promise.all([
    getProductReviews(product.id),
    getStoreSettings(),
  ]);
  const categoryHref = product.categorySlug
    ? `/shop?category=${product.categorySlug}`
    : "/shop";
  const freeOnAll =
    settings.freeDeliveryThreshold <= 0 || settings.deliveryFee <= 0;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    category: product.categoryName,
    sku: product.id,
    brand: { "@type": "Brand", name: siteConfig.name },
    ...(product.images.length > 0
      ? { image: product.images.map((image) => image.url) }
      : {}),
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/product/${product.slug}`),
      priceCurrency: siteConfig.currencyCode,
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(summary.count > 0 && summary.average !== null
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: summary.average,
            reviewCount: summary.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  const breadcrumbEntries = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    ...(product.categorySlug
      ? [{ name: product.categoryName, path: categoryHref }]
      : []),
    { name: product.name, path: `/product/${product.slug}` },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbEntries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: absoluteUrl(entry.path),
    })),
  };

  return (
    <div className="bg-sand-light/75">
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="container-page pb-16 pt-6 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-soft"
        >
          <Link href="/" className="transition-colors hover:text-brand">
            Home
          </Link>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          <Link href="/shop" className="transition-colors hover:text-brand">
            Shop
          </Link>
          {product.categorySlug ? (
            <>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
              <Link
                href={categoryHref}
                className="transition-colors hover:text-brand"
              >
                {product.categoryName}
              </Link>
            </>
          ) : null}
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          <span
            aria-current="page"
            className="max-w-[60vw] truncate text-ink"
          >
            {product.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductGallery
              images={product.images}
              productName={product.name}
              isNew={product.isNew}
              isBestSeller={product.isBestSeller}
              outOfStock={product.stock <= 0}
            />
          </div>

          <div>
            <Link
              href={categoryHref}
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand transition-colors hover:text-accent-dark"
            >
              {product.categoryName}
            </Link>
            <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
              <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
                {product.name}
              </h1>
              <WishlistButton
                product={product}
                variant="labeled"
                className="mt-1"
              />
            </div>
            {product.shortDescription ? (
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                {product.shortDescription}
              </p>
            ) : null}

            {summary.count > 0 && summary.average !== null ? (
              <a
                href="#reviews"
                className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-brand"
              >
                <StarRating
                  rating={summary.average}
                  label={`Average rating ${summary.average} out of 5 from ${summary.count} reviews`}
                />
                <span className="font-semibold text-ink">
                  {summary.average.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="underline decoration-line underline-offset-4">
                  {summary.count} {summary.count === 1 ? "review" : "reviews"}
                </span>
              </a>
            ) : null}

            <ProductPurchasePanel product={product} />

            {product.description ? (
              <div className="mt-8 border-t border-line pt-6">
                <h2 className="font-display text-xl text-ink">
                  About this piece
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {product.description}
                </p>
              </div>
            ) : null}

            <ul className="mt-6 grid list-none gap-3 rounded-2xl border border-line bg-white p-4 text-sm text-ink sm:grid-cols-3">
              <li className="flex gap-2.5">
                <Truck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                />
                <div>
                  <p className="font-semibold">Nationwide delivery</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {freeOnAll
                      ? "Free on every order"
                      : `Free over ${formatPrice(settings.freeDeliveryThreshold)}`}
                  </p>
                </div>
              </li>
              <li className="flex gap-2.5">
                <PackageCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                />
                <div>
                  <p className="font-semibold">Cash on Delivery</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {siteConfig.advancePaymentPercent}% advance, rest on
                    delivery
                  </p>
                </div>
              </li>
              <li className="flex gap-2.5">
                <RotateCcw
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                />
                <div>
                  <p className="font-semibold">
                    {siteConfig.returnWindowDays}-day returns
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    Easy exchanges
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <ProductReviews
          product={product}
          reviews={reviews}
          summary={summary}
          reviewsEnabled={isSupabaseConfigured}
        />

        {related.length > 0 ? (
          <section
            aria-labelledby="related-products-heading"
            className="mt-16 border-t border-line pt-10 sm:mt-20"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                  You may also like
                </p>
                <h2
                  id="related-products-heading"
                  className="mt-2 font-display text-2xl text-ink sm:text-3xl"
                >
                  More from the collection
                </h2>
              </div>
              <Link
                href={categoryHref}
                className="text-sm font-semibold text-brand transition-colors hover:text-accent-dark"
              >
                Browse more
              </Link>
            </div>

            <Reveal delay={0.05} className="mt-7">
              <ul className="grid list-none grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {related.map((item) => (
                  <li key={item.id}>
                    <ProductCard product={item} />
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>
        ) : null}
      </div>
    </div>
  );
}
