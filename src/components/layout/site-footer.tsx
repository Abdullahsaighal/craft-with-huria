import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";

const linkGroups = [
  { title: "Shop", links: siteConfig.footerLinks.shop },
  { title: "Help", links: siteConfig.footerLinks.help },
  { title: "Company", links: siteConfig.footerLinks.company },
];

export function SiteFooter() {
  return (
    <footer className="on-dark relative overflow-hidden bg-gradient-to-b from-brand-dark to-[#072929] text-sand/80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots-light opacity-20 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.1] mix-blend-overlay"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-72 w-72 animate-blob rounded-full bg-accent/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-72 w-72 animate-blob-slow rounded-full bg-brand-light/30 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none overflow-hidden text-center font-display text-[19vw] font-semibold leading-[0.8] tracking-tight text-white/[0.035]"
      >
        Craft with Huria
      </span>
      <div className="container-page relative grid gap-10 py-14 lg:grid-cols-12 lg:gap-8 lg:py-16">
        <div className="lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sand/70">
            {siteConfig.description}
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              />
              <span>{siteConfig.contact.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              />
              <a
                href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                className="transition-colors hover:text-white"
              >
                {siteConfig.contact.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              />
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="transition-colors hover:text-white"
              >
                {siteConfig.contact.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
          {linkGroups.map((group) => (
            <div key={group.title}>
              <h2 className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                <span
                  aria-hidden="true"
                  className="h-px w-4 bg-accent"
                />
                {group.title}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="link-underline transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 px-3 py-1">
              {siteConfig.advancePaymentPercent}% Advance Payment
            </span>
            <span className="rounded-full border border-white/15 px-3 py-1">
              Cash on Delivery
            </span>
            <span className="rounded-full border border-white/15 px-3 py-1">
              Bank Transfer
            </span>
            <span className="rounded-full border border-white/15 px-3 py-1">
              Prices in {siteConfig.currencyCode}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
