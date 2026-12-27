"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  HandHeart,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { RotatingBadge } from "@/components/layout/rotating-badge";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/catalog";

interface HeroProps {
  product: Product | null;
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

const rise = (reduce: boolean | null, delay: number) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.55,
    delay: reduce ? 0 : delay,
    ease: [0.22, 1, 0.36, 1] as const,
  },
});

export function Hero({
  product,
  deliveryFee,
  freeDeliveryThreshold,
}: HeroProps) {
  const reduce = useReducedMotion();
  const heroImage = product?.images[0] ?? null;
  const hasHeroProduct = Boolean(product && heroImage);
  const freeOnAll = freeDeliveryThreshold <= 0 || deliveryFee <= 0;

  return (
    <section className="relative overflow-hidden bg-sand-light/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-paper opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.14] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 animate-blob rounded-full bg-accent-soft opacity-80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 animate-blob-slow rounded-full bg-brand-soft opacity-70 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-10 hidden h-11 w-11 animate-float items-center justify-center rounded-2xl border border-accent/25 bg-white/80 text-accent shadow-card backdrop-blur lg:inline-flex"
      >
        <Gift className="h-5 w-5" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 right-[44%] hidden h-9 w-9 animate-float-slow items-center justify-center rounded-full border border-brand/15 bg-white/85 text-brand shadow-card backdrop-blur xl:inline-flex"
      >
        <Heart className="h-4 w-4" />
      </span>
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute left-[46%] top-16 hidden h-5 w-5 animate-float-slow text-accent/70 lg:block"
      />

      <div className="container-page relative grid items-center gap-14 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className={hasHeroProduct ? "lg:col-span-6" : "lg:col-span-8"}>
          <motion.p
            {...rise(reduce, 0)}
            className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand shadow-sm sm:text-xs"
          >
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
            Handmade gifts &amp; bouquets
          </motion.p>

          <motion.h1
            {...rise(reduce, 0.08)}
            className="mt-5 max-w-xl font-display text-[2.6rem] leading-[1.05] tracking-tight text-ink text-balance sm:text-5xl lg:text-[3.6rem]"
          >
            Handmade gifts for{" "}
            <span className="relative inline-block">
              <em className="text-shine font-medium italic">
                every celebration.
              </em>
              <svg
                aria-hidden="true"
                viewBox="0 0 240 12"
                fill="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-accent/70"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 8.5C48 3.5 118 2.5 237 6.5"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            {...rise(reduce, 0.16)}
            className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg"
          >
            Handcrafted bouquets, thoughtful gift sets and little surprises —
            made with love for the people you care about across{" "}
            {siteConfig.country}, delivered to your door with a{" "}
            {siteConfig.advancePaymentPercent}% advance payment and the rest
            Cash on Delivery.
          </motion.p>

          <motion.div
            {...rise(reduce, 0.24)}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              href="/shop"
              className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-brand px-7 text-sm font-semibold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-lg"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <span className="relative">Shop the collection</span>
              <ArrowRight
                aria-hidden="true"
                className="relative h-4 w-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/#categories"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/75 px-7 text-sm font-semibold text-ink backdrop-blur transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-white hover:text-brand"
            >
              Explore categories
              <Sparkles
                aria-hidden="true"
                className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
              />
            </Link>
          </motion.div>

          <motion.ul
            {...rise(reduce, 0.32)}
            className="mt-8 flex flex-wrap gap-2.5 text-xs font-medium text-ink-soft sm:text-[13px]"
          >
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/75 px-3.5 py-1.5">
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
              {siteConfig.advancePaymentPercent}% advance · Cash on Delivery
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/75 px-3.5 py-1.5">
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
              {freeOnAll
                ? "Free delivery on every order"
                : `Free delivery over ${formatPrice(freeDeliveryThreshold)}`}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/75 px-3.5 py-1.5">
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
              {siteConfig.returnWindowDays}-day easy returns
            </li>
          </motion.ul>
        </div>

        {hasHeroProduct && product && heroImage ? (
          <motion.div
            className="relative mb-6 lg:col-span-6 lg:mb-0"
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: reduce ? 0 : 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="absolute -top-8 left-1/2 z-20 hidden -translate-x-1/2 lg:block">
              <RotatingBadge id="hero-badge-ring" />
            </div>
            <div
              aria-hidden="true"
              className="absolute -inset-3 rotate-1 rounded-[2.25rem] bg-accent-soft/80 sm:-inset-4"
            />
            <div
              aria-hidden="true"
              className="absolute -inset-2 -rotate-2 rounded-[2.25rem] border border-brand/15"
            />
            <div className="card-shine group relative aspect-[4/5] overflow-hidden rounded-[2.25rem] bg-sand shadow-soft ring-1 ring-black/5 sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src={heroImage.url}
                alt={heroImage.alt || product.name}
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/45 to-transparent"
              />
              <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-brand shadow-card backdrop-blur">
                <ShieldCheck
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-accent"
                />
                {siteConfig.advancePaymentPercent}% advance · Cash on Delivery
              </div>
              <div className="absolute left-4 top-4 inline-flex items-center gap-2.5 rounded-2xl bg-white/95 py-2 pl-2 pr-3.5 shadow-card backdrop-blur">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <HandHeart aria-hidden="true" className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-ink">
                  Handmade
                  <span className="block text-[10px] font-medium text-ink-soft">
                    with love
                  </span>
                </span>
              </div>
            </div>

            <div className="absolute bottom-6 right-4 z-10 hidden items-center gap-2.5 rounded-2xl border border-line/70 bg-white/95 px-3.5 py-2.5 shadow-card backdrop-blur sm:flex">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <Sparkles aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-semibold leading-tight text-ink">
                Personalised gifts
                <span className="block text-[10px] font-medium text-ink-soft">
                  names &amp; messages
                </span>
              </span>
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="group absolute -bottom-6 left-4 right-4 z-10 flex items-center gap-3 rounded-2xl border border-line/70 bg-white/95 p-3 shadow-card backdrop-blur transition-shadow hover:shadow-soft sm:left-6 sm:right-auto sm:w-72"
            >
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                <Image
                  src={heroImage.url}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">
                  {product.name}
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">
                  {formatPrice(product.price)}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white transition-colors group-hover:bg-accent-dark"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
