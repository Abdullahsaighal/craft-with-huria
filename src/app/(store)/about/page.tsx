import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { HelpBanner } from "@/components/home/help-banner";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { getStoreSettings } from "@/lib/settings/store-settings";

export const metadata: Metadata = buildMetadata({
  title: "About Us",
  description: `${siteConfig.name} creates handmade gifts and handcrafted bouquets for every occasion across Pakistan — with ${siteConfig.advancePaymentPercent}% advance payment, Cash on Delivery and honest prices.`,
  path: "/about",
});

const values = [
  {
    icon: Sparkles,
    title: "Considered, not complicated",
    description:
      "Every gift in our collection is chosen because it feels personal — thoughtful, beautifully presented and made to bring a smile.",
  },
  {
    icon: ShieldCheck,
    title: "Honest prices",
    description:
      "We keep our range focused and our margins fair. No inflated discounts, no gimmicks — just clear prices in PKR and delivery charges shown up front.",
  },
  {
    icon: HeartHandshake,
    title: "People behind the parcels",
    description:
      "From help choosing the perfect gift to checking on a delivery, the same small team answers your messages and makes sure things are put right.",
  },
];

export default async function AboutPage() {
  const settings = await getStoreSettings();
  const freeOnAll =
    settings.freeDeliveryThreshold <= 0 || settings.deliveryFee <= 0;
  const promises = [
    {
      icon: Truck,
      title: "Nationwide delivery",
      detail: freeOnAll
        ? "Free delivery on every order"
        : `Free over ${formatPrice(settings.freeDeliveryThreshold)}`,
    },
    {
      icon: PackageCheck,
      title: "Cash on Delivery",
      detail: `${siteConfig.advancePaymentPercent}% advance, rest on delivery`,
    },
    {
      icon: RotateCcw,
      title: `${siteConfig.returnWindowDays}-day returns`,
      detail: "Easy exchanges and refunds",
    },
    {
      icon: HeartHandshake,
      title: "Real human help",
      detail: "One WhatsApp message away",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Our story"
        title="Thoughtful gifts for every occasion"
        description={`${siteConfig.name} brings together handcrafted bouquets, personalised gifts and little surprises — made to make every celebration feel a little more special.`}
        breadcrumb="About"
        path="/about"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              Why we exist
            </p>
            <h2 className="mt-3 max-w-xl font-display text-3xl leading-tight text-ink sm:text-4xl">
              A gift should feel personal — thoughtful, beautiful and made for
              someone you love.
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
              <p>
                We started {siteConfig.name} with a simple idea: finding the
                perfect gift online should feel as special as giving it. Too
                often it means endless scrolling, unclear prices or gifts that
                look nothing like the photos when they arrive.
              </p>
              <p>
                So we built a smaller, more careful collection. Every bouquet,
                gift box and handmade keepsake is crafted with care, beautiful
                materials and a look that feels personal rather than
                mass-produced. We price things fairly, show delivery charges
                clearly and let you pay cash when your order reaches your door.
              </p>
              <p>
                Today we deliver to homes across {siteConfig.country} from our
                base in {siteConfig.contact.address}. Questions are answered by
                real people on WhatsApp, and if something is not right, our{" "}
                {siteConfig.returnWindowDays}-day returns policy has you
                covered.
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                Explore the collection
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-full border border-brand/20 px-6 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                Get in touch
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 -rotate-1 rounded-[2.25rem] bg-accent-soft/80"
              />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-sand shadow-soft">
                <Image
                  src="/products/romantic-teddy-bouquet-combo-1.jpg"
                  alt="Teddy bear, flower bouquet and chocolate bouquet gift setup"
                  fill
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="relative mx-4 -mt-8 rounded-2xl border border-line bg-white p-4 shadow-card sm:mx-8 sm:p-5">
                <p className="font-display text-lg text-ink">
                  Made for birthdays, weddings and little moments in between.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  A focused collection of handmade gifts, delivered with care
                  across {siteConfig.country}.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-sand py-12 sm:py-14">
        <div className="container-page">
          <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((promise) => (
              <li
                key={promise.title}
                className="flex items-start gap-3 rounded-2xl border border-line/70 bg-white/80 p-4"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <promise.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {promise.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    {promise.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              What we care about
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
              Three things we won&apos;t compromise on
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              They guide every product we add and every order we pack.
            </p>
          </div>

          <ul className="mt-10 grid list-none gap-5 md:grid-cols-3">
            {values.map((value, index) => (
              <li key={value.title}>
                <Reveal delay={index * 0.08} className="h-full">
                  <div className="h-full rounded-3xl border border-line bg-sand-light p-6 transition-shadow hover:shadow-card">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                      <value.icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-xl text-ink">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {value.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HelpBanner />
    </>
  );
}
