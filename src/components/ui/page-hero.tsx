import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import {
  Breadcrumbs,
  buildBreadcrumbJsonLd,
} from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumb: string;
  path: string;
  children?: ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumb,
  path,
  children,
}: PageHeroProps) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: breadcrumb, path },
  ];
  const titleWords = title.trim().split(" ");
  const titleLastWord = titleWords.pop() ?? title;

  return (
    <section className="on-dark relative overflow-hidden bg-gradient-to-br from-brand-dark via-brand-dark to-brand text-sand">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots-light opacity-25 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots-drift opacity-15 [mask-image:radial-gradient(ellipse_at_bottom_left,black,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.08] mix-blend-overlay"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 animate-blob rounded-full bg-accent/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 animate-blob-slow rounded-full bg-brand-light/40 blur-3xl"
      />
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-12 hidden h-6 w-6 animate-float-slow text-accent/60 sm:block"
      />
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-1/3 hidden h-4 w-4 animate-twinkle text-accent/50 lg:block"
      />
      <div className="container-page relative py-10 sm:py-14 lg:py-16">
        <Breadcrumbs
          tone="light"
          items={[
            { label: "Home", href: "/" },
            { label: breadcrumb },
          ]}
        />
        <p className="mt-6 inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
          <span
            aria-hidden="true"
            className="h-px w-6 bg-gradient-to-r from-accent to-accent/10"
          />
          {eyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl leading-[1.12] text-balance text-white sm:text-4xl lg:text-5xl">
          {titleWords.length > 1 ? `${titleWords.slice(0, -1).join(" ")} ` : ""}
          <span className="text-shine italic">{titleLastWord}</span>
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sand/80 sm:text-base">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </section>
  );
}
