import Link from "next/link";
import {
  ArrowUpRight,
  Baby,
  Cake,
  Gem,
  Gift,
  Heart,
  Sparkles,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const occasions = [
  {
    label: "New Baby",
    note: "Hampers & keepsakes",
    href: "/shop?category=baby-gifts",
    icon: Baby,
    tone: "bg-brand-soft text-brand",
  },
  {
    label: "Birthday",
    note: "Chocolate & teddy combos",
    href: "/shop?category=chocolate-bouquets",
    icon: Cake,
    tone: "bg-accent-soft text-accent-dark",
  },
  {
    label: "Romance",
    note: "Teddy & bouquet sets",
    href: "/shop?category=romantic-gifts",
    icon: Heart,
    tone: "bg-[#fde8ee] text-[#b83a63]",
  },
  {
    label: "Wedding",
    note: "Luxury gift boxes",
    href: "/shop?category=gift-hampers",
    icon: Gem,
    tone: "bg-[#efe9fb] text-[#6d4bb8]",
  },
  {
    label: "Engagement",
    note: "Sweet celebration boxes",
    href: "/shop?category=chocolate-bouquets",
    icon: Sparkles,
    tone: "bg-brand-soft text-brand",
  },
  {
    label: "Just Because",
    note: "Little surprises",
    href: "/shop",
    icon: Gift,
    tone: "bg-accent-soft text-accent-dark",
  },
];

export function OccasionStrip() {
  return (
    <section className="relative overflow-hidden bg-sand-light/70 py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-dots opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div className="container-page relative">
        <Reveal>
          <SectionHeading
            eyebrow="Shop by occasion"
            title="A gift for every moment"
            description="From tiny welcomes to grand celebrations — pick a moment and we will help you make it memorable."
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-9 sm:mt-11">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {occasions.map((occasion) => (
              <Link
                key={occasion.label}
                href={occasion.href}
                className="group relative flex flex-col items-start gap-4 overflow-hidden rounded-2xl border border-line/80 bg-white/85 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-accent-soft/80 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-brand via-accent to-transparent transition-transform duration-500 group-hover:scale-x-100"
                />
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 ${occasion.tone}`}
                >
                  <occasion.icon className="h-5 w-5" />
                </span>
                <span className="relative">
                  <span className="block text-sm font-semibold text-ink transition-colors group-hover:text-brand sm:text-[15px]">
                    {occasion.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-ink-soft">
                    {occasion.note}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-sand text-ink-soft opacity-0 transition-all duration-300 group-hover:rotate-45 group-hover:bg-brand group-hover:text-white group-hover:opacity-100"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
