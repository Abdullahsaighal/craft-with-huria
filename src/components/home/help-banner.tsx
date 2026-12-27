import Link from "next/link";
import { Clock, MessageCircle, PackageSearch, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function HelpBanner() {
  return (
    <section className="bg-white/75 py-16 sm:py-20">
      <div className="container-page">
        <Reveal>
          <div className="on-dark relative overflow-hidden rounded-[2.5rem] bg-brand px-6 py-10 text-white shadow-[0_30px_80px_-40px_rgba(15,76,76,0.75)] sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-dark via-brand to-brand-light opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-grain opacity-[0.1] mix-blend-overlay"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dots-light opacity-25 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 animate-blob rounded-full bg-accent/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 animate-blob-slow rounded-full bg-brand-light/50 blur-3xl"
            />
            <MessageCircle
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -right-4 hidden h-64 w-64 text-white/[0.06] sm:block"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
                  <span
                    aria-hidden="true"
                    className="h-px w-6 bg-gradient-to-r from-accent to-accent/10"
                  />
                  We&apos;re here to help
                </p>
                <h2 className="mt-4 font-display text-3xl leading-[1.15] text-white text-balance sm:text-4xl">
                  Have a question? We&apos;re{" "}
                  <span className="text-shine italic">one message away.</span>
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-sand/80 sm:text-base">
                  Ask us about gift options, {siteConfig.advancePaymentPercent}%
                  advance payment, delivery times or anything else — our team
                  replies during store hours.
                </p>
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-sand/90 backdrop-blur-sm">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                  {siteConfig.contact.hours}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-whatsapp px-6 text-sm font-semibold text-white shadow-lg shadow-whatsapp/25 transition-all hover:-translate-y-0.5 hover:bg-whatsapp-dark"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <MessageCircle
                    aria-hidden="true"
                    className="relative h-4 w-4"
                  />
                  <span className="relative">Chat on WhatsApp</span>
                </a>
                <Link
                  href="/track-order"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand transition-all hover:-translate-y-0.5 hover:bg-sand"
                >
                  <PackageSearch
                    aria-hidden="true"
                    className="h-4 w-4 text-accent-dark"
                  />
                  Track your order
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
                >
                  <Sparkles aria-hidden="true" className="h-4 w-4 text-accent" />
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
