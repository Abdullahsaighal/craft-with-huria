import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Category, Product } from "@/types/catalog";

export function CategoryGrid({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  return (
    <section
      id="categories"
      className="relative scroll-mt-24 overflow-hidden bg-white/75 py-16 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 animate-blob rounded-full bg-brand-soft/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 animate-blob-slow rounded-full bg-accent-soft/60 blur-3xl"
      />
      <div className="container-page relative">
        <Reveal>
          <SectionHeading
            eyebrow="Browse by category"
            title="Find the perfect gift"
            description="From handcrafted bouquets to thoughtful gift sets — explore collections made for every occasion."
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-9 sm:mt-11">
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => {
              const count = products.filter(
                (product) => product.categorySlug === category.slug,
              ).length;

              return (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  className="card-shine group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-sand shadow-sm ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-soft hover:ring-accent/30"
                >
                  {category.imageUrl ? (
                    <Image
                      src={category.imageUrl}
                      alt={category.imageAlt || category.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                    />
                  ) : null}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-ink/5"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand shadow-sm backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5">
                    <Sparkles aria-hidden="true" className="h-3 w-3 text-accent" />
                    {count} {count === 1 ? "gift" : "gifts"}
                  </span>
                  <div className="relative z-10 p-5 text-white sm:p-6">
                    <h3 className="font-display text-xl leading-snug text-balance sm:text-2xl">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 hidden text-xs leading-relaxed text-white/80 sm:block">
                      {category.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur transition-colors group-hover:border-white/50 group-hover:bg-white/20">
                      Explore
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white transition-transform group-hover:translate-x-0.5">
                        <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                      </span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
