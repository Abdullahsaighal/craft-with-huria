import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { ContactWhatsAppForm } from "@/components/contact/contact-whatsapp-form";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description: `Get in touch with ${siteConfig.name} on WhatsApp, phone or email. We are here to help with products, orders, delivery and returns.`,
  path: "/contact",
});

const quickLinks = [
  { label: "Track your order", href: "/track-order" },
  { label: "Shipping & delivery", href: "/shipping" },
  { label: "Returns & exchanges", href: "/returns" },
  { label: "Frequently asked questions", href: "/faq" },
];

export default function ContactPage() {
  const phoneHref = `tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`;

  return (
    <>
      <PageHero
        eyebrow="We're here to help"
        title="Get in touch"
        description="Questions about a product, an order or a return? Send us a message on WhatsApp — it is the quickest way to reach our team."
        breadcrumb="Contact"
        path="/contact"
      />

      <section className="py-12 sm:py-16">
        <div className="container-page grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
          <div>
            <h2 className="font-display text-2xl text-ink sm:text-3xl">
              Talk to a real person
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-base">
              Whether you are choosing a colour, checking on a delivery or
              starting a return, our small team is happy to help.
            </p>

            <ul className="mt-6 grid list-none gap-4 sm:grid-cols-2">
              <li>
                <a
                  href={getWhatsAppUrl(
                    `Hello ${siteConfig.name}, I have a question about your products.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col rounded-2xl border border-whatsapp/25 bg-white p-5 shadow-card transition-colors hover:border-whatsapp/60"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-whatsapp/10 text-whatsapp-dark">
                    <MessageCircle aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                    WhatsApp · fastest
                  </span>
                  <span className="mt-1 text-base font-semibold text-ink transition-colors group-hover:text-brand">
                    {siteConfig.whatsapp.display}
                  </span>
                  <span className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    Product advice, order updates and returns.
                  </span>
                </a>
              </li>

              <li>
                <a
                  href={phoneHref}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-colors hover:border-brand/40"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Phone aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                    Call us
                  </span>
                  <span className="mt-1 text-base font-semibold text-ink transition-colors group-hover:text-brand">
                    {siteConfig.contact.phone}
                  </span>
                  <span className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    Available during store hours.
                  </span>
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-colors hover:border-brand/40"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Mail aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                    Email
                  </span>
                  <span className="mt-1 break-all text-base font-semibold text-ink transition-colors group-hover:text-brand">
                    {siteConfig.contact.email}
                  </span>
                  <span className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    We reply within one working day.
                  </span>
                </a>
              </li>

              <li>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
                    <Clock aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
                    Store hours
                  </span>
                  <span className="mt-1 text-base font-semibold text-ink">
                    {siteConfig.contact.hours}
                  </span>
                  <span className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    Messages sent outside these hours are answered the next
                    working morning.
                  </span>
                </div>
              </li>
            </ul>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-sand/60 p-4 text-sm text-ink-soft">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              />
              <p className="leading-relaxed">
                <span className="font-semibold text-ink">
                  Based in {siteConfig.contact.address}.
                </span>{" "}
                We are an online-first store delivering across{" "}
                {siteConfig.country}.
              </p>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                Helpful links
              </h3>
              <ul className="mt-3 list-none divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-sand-light hover:text-brand"
                    >
                      {link.label}
                      <ChevronRight
                        aria-hidden="true"
                        className="h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ContactWhatsAppForm />
        </div>
      </section>
    </>
  );
}
