import Link from "next/link";
import { ArrowRight, Home, MessageCircle, ShoppingBag } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";

const quickLinks = [
  { label: "Shop all products", href: "/shop" },
  { label: "Track an order", href: "/track-order" },
  { label: "Help & FAQ", href: "/faq" },
  { label: "Contact us", href: "/contact" },
];

export function NotFoundContent() {
  return (
    <section className="relative flex-1 overflow-hidden bg-sand-light">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-4 h-72 w-72 rounded-full bg-accent-soft opacity-80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand-soft opacity-80 blur-3xl"
      />

      <div className="container-page relative flex flex-col items-center py-20 text-center sm:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          Error 404
        </p>
        <p
          aria-hidden="true"
          className="mt-4 font-display text-7xl font-medium leading-none text-brand/15 sm:text-8xl"
        >
          404
        </p>
        <h1 className="mt-4 max-w-xl font-display text-3xl leading-tight text-ink sm:text-4xl">
          This page seems to have wandered off.
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-base">
          The page you are looking for may have moved, been removed, or the
          link may be mistyped. Let&apos;s get you back to something lovely for
          your home.
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <Link
            href="/shop"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/70 px-6 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
          >
            <ShoppingBag aria-hidden="true" className="h-4 w-4" />
            Shop the collection
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        <nav aria-label="Helpful links" className="mt-10">
          <ul className="flex list-none flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-brand underline decoration-line underline-offset-4 transition-colors hover:text-accent-dark"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={getWhatsAppUrl(
            `Hello ${siteConfig.name}, I couldn't find what I was looking for on your website. Can you help?`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          Need a hand? Chat on WhatsApp
        </a>
      </div>
    </section>
  );
}
