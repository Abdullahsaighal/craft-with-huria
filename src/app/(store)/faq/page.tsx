import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { HelpBanner } from "@/components/home/help-banner";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { buildFaqCategories, getAllFaqItems } from "@/data/faq";
import { buildMetadata } from "@/lib/seo";
import { getStoreSettings } from "@/lib/settings/store-settings";

export const metadata: Metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description: `Answers to common questions about ordering, payment, delivery, returns and products at ${siteConfig.name}.`,
  path: "/faq",
});

export default async function FaqPage() {
  const settings = await getStoreSettings();
  const faqCategories = buildFaqCategories(settings);
  const allFaqItems = getAllFaqItems(faqCategories);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allFaqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <PageHero
        eyebrow="Help centre"
        title="Frequently asked questions"
        description="Quick answers about ordering, payments, delivery, returns and looking after your pieces. Can't find what you need? Message us on WhatsApp."
        breadcrumb="FAQ"
        path="/faq"
      />

      <section className="py-12 sm:py-16">
        <div className="container-page grid items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          <aside className="lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Topics
            </p>
            <nav aria-label="FAQ topics" className="mt-3">
              <ul className="list-none divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white lg:block">
                {faqCategories.map((category) => (
                  <li key={category.id}>
                    <a
                      href={`#${category.id}`}
                      className="block px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-sand-light hover:text-brand"
                    >
                      {category.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="mt-4 hidden text-xs leading-relaxed text-ink-soft lg:block">
              Still stuck? Tap the WhatsApp button on any page and our team
              will help.
            </p>
          </aside>

          <div className="min-w-0 space-y-10">
            {faqCategories.map((category) => (
              <section
                key={category.id}
                id={category.id}
                aria-labelledby={`${category.id}-heading`}
                className="scroll-mt-28"
              >
                <h2
                  id={`${category.id}-heading`}
                  className="font-display text-2xl text-ink sm:text-[1.7rem]"
                >
                  {category.title}
                </h2>
                <p className="mt-1.5 text-sm text-ink-soft">
                  {category.description}
                </p>

                <ul className="mt-4 list-none space-y-3">
                  {category.items.map((item) => (
                    <li key={item.question}>
                      <details className="group rounded-2xl border border-line bg-white px-5 shadow-card open:shadow-soft">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-ink marker:content-none sm:text-[15px]">
                          <span>{item.question}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-open:rotate-180"
                          />
                        </summary>
                        <p className="border-t border-line/70 pb-4 pt-3 text-sm leading-relaxed text-ink-soft">
                          {item.answer}
                        </p>
                      </details>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <HelpBanner />
    </>
  );
}
