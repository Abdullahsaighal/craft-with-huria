import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Product } from "@/types/catalog";

interface ProductSectionProps {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  products: Product[];
  href: string;
  linkLabel: string;
  tone?: "white" | "sand";
}

export function ProductSection({
  id,
  eyebrow,
  title,
  description,
  products,
  href,
  linkLabel,
  tone = "white",
}: ProductSectionProps) {
  return (
    <section
      id={id}
      className={`relative scroll-mt-24 overflow-hidden py-16 sm:py-20 ${
        tone === "sand" ? "bg-sand-light/70" : "bg-white/75"
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute h-72 w-72 animate-blob rounded-full blur-3xl ${
          tone === "sand"
            ? "-right-24 top-6 bg-accent-soft/60"
            : "-left-24 bottom-0 bg-brand-soft/60"
        }`}
      />
      <div className="container-page relative">
        <Reveal>
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            href={href}
            linkLabel={linkLabel}
          />
        </Reveal>

        <Reveal delay={0.08} className="mt-9 sm:mt-11">
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
