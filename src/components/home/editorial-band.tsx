import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { RotatingBadge } from "@/components/layout/rotating-badge";
import { Reveal } from "@/components/motion/reveal";

const promises = [
  "Handcrafted with care",
  "Honest prices, no gimmicks",
  "Real people on WhatsApp when you need help",
];

export function EditorialBand() {
  return (
    <section className="on-dark relative overflow-hidden bg-brand-dark py-16 text-sand sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots-light opacity-25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.12] mix-blend-overlay"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 animate-blob rounded-full bg-brand-light/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 animate-blob-slow rounded-full bg-accent/20 blur-3xl"
      />

      <div className="container-page relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-gradient-to-r from-accent to-accent/10"
            />
            Our promise
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl leading-[1.15] text-white text-balance sm:text-4xl lg:text-[2.6rem]">
            Made with love, given with{" "}
            <span className="text-shine italic">meaning.</span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sand/75 sm:text-base">
            We believe a gift should feel personal — not mass-produced. Every
            bouquet and handmade keepsake in our collection is crafted with
            care, beautiful materials and a little bit of heart.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {promises.map((promise) => (
              <li
                key={promise}
                className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[13px] font-medium leading-snug text-sand/90 backdrop-blur-sm"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                  <Check aria-hidden="true" className="h-3 w-3" />
                </span>
                {promise}
              </li>
            ))}
          </ul>

          <Link
            href="/about"
            className="group mt-8 inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
          >
            Read our story
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-5">
          <div className="relative mx-auto max-w-md pb-8 lg:max-w-none">
            <div className="card-shine group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 bg-brand-light/30 shadow-2xl">
              <Image
                src="/products/romantic-teddy-bouquet-combo-1.jpg"
                alt="Handcrafted teddy bear, flower bouquet and chocolate gift combo"
                fill
                sizes="(min-width: 1024px) 32vw, 90vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brand-dark/60 via-transparent to-transparent"
              />
            </div>
            <div className="absolute -bottom-2 -left-3 w-36 overflow-hidden rounded-2xl border-4 border-brand-dark shadow-2xl sm:-left-6 sm:w-44">
              <div className="relative aspect-[4/5]">
                <Image
                  src="/products/luxury-jewellery-chocolate-gift-box-1.jpg"
                  alt="Luxury red jewellery and chocolate gift box"
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -right-2 top-5 inline-flex items-center gap-2 rounded-2xl bg-white/95 px-3.5 py-2 text-[11px] font-semibold text-brand shadow-card backdrop-blur sm:-right-4">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-accent" />
              100% handmade
            </div>
            <div className="absolute -bottom-4 -right-4 hidden sm:block">
              <RotatingBadge id="editorial-badge-ring" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
