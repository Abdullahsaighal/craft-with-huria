import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export interface LegalSectionData {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface LegalArticleProps {
  updatedAt: string;
  intro?: string;
  sections: LegalSectionData[];
}

export function LegalArticle({
  updatedAt,
  intro,
  sections,
}: LegalArticleProps) {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-soft">
          Last updated: {updatedAt}
        </p>

        {intro ? (
          <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
            {intro}
          </p>
        ) : null}

        <div className="mt-8 space-y-9">
          {sections.map((section, index) => {
            const headingId = `section-${index + 1}`;
            return (
              <section key={section.title} aria-labelledby={headingId}>
                <h2
                  id={headingId}
                  className="font-display text-xl text-ink sm:text-2xl"
                >
                  {index + 1}. {section.title}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-[15px]"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-soft marker:text-brand sm:text-[15px]">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>

        <aside className="mt-12 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
          <h2 className="font-display text-xl text-ink">
            Questions about this policy?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Message us on WhatsApp or email{" "}
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="font-medium text-brand underline decoration-line underline-offset-4 transition-colors hover:text-accent-dark"
            >
              {siteConfig.contact.email}
            </a>{" "}
            and our team will help.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a
              href={getWhatsAppUrl(
                `Hello ${siteConfig.name}, I have a question about your policies.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              Chat on WhatsApp
            </a>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-brand/20 px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
            >
              <Phone aria-hidden="true" className="h-4 w-4" />
              Contact us
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
