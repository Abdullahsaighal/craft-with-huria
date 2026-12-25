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
      className={`scroll-mt-24 py-16 sm:py-20 ${
        tone === "sand" ? "bg-sand-light" : "bg-white"
      }`}
    >
      <div className="container-page">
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
