import { PenLine, ShoppingBag, Truck } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";

const steps = [
  {
    number: "01",
    title: "Pick the perfect gift",
    text: "Browse our hampers, bouquets and keepsakes, then add your favourites to the cart.",
    icon: ShoppingBag,
  },
  {
    number: "02",
    title: "Add your personal touch",
    text: "Tell us the name, date or message on WhatsApp after ordering — we will make it personal.",
    icon: PenLine,
  },
  {
    number: "03",
    title: "Delivered with love",
    text: `We hand-pack your gift and deliver it across Pakistan — pay a ${siteConfig.advancePaymentPercent}% advance to confirm, with the rest Cash on Delivery.`,
    icon: Truck,
  },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-sand-light/70 py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-64 w-64 animate-blob rounded-full bg-accent-soft/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 animate-blob-slow rounded-full bg-brand-soft/80 blur-3xl"
      />
      <div className="container-page relative">
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="Ordering a gift is easy"
            description="Three simple steps between you and a smile — no complicated checkout, no surprises."
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-9 sm:mt-11">
          <ol className="grid gap-4 sm:gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.number}
                className="group relative overflow-hidden rounded-3xl border border-line/80 bg-white/85 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/20 hover:shadow-card sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-accent via-brand to-transparent transition-transform duration-500 group-hover:scale-x-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-4 font-display text-5xl font-semibold leading-none text-brand/10 transition-all duration-500 group-hover:-translate-y-1 group-hover:text-brand/15"
                >
                  {step.number}
                </span>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-soft to-white text-brand ring-1 ring-brand/10 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <step.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl leading-snug text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {step.text}
                </p>
                {index < steps.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 top-1/2 hidden h-3 w-3 -translate-y-1/2 rotate-45 border-r border-t border-brand/25 md:block"
                  />
                ) : null}
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
