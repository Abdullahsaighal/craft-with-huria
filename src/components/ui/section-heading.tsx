import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: SectionHeadingProps) {
  const words = title.trim().split(" ");
  const lastWord = words.pop() ?? title;
  const leading = words.join(" ");

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand/10 bg-brand-soft/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand shadow-sm backdrop-blur">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
          {eyebrow}
        </p>
        <h2 className="mt-4 font-display text-3xl leading-[1.12] text-ink text-balance sm:text-4xl lg:text-[2.6rem]">
          {leading ? `${leading} ` : ""}
          <span className="text-shine italic">{lastWord}</span>
        </h2>
        <span
          aria-hidden="true"
          className="mt-4 block h-1 w-16 rounded-full bg-gradient-to-r from-accent via-accent/60 to-transparent"
        />
        {description ? (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft text-pretty sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-brand/20 bg-white px-5 py-2.5 text-sm font-semibold text-brand shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:text-white hover:shadow-card sm:self-auto"
        >
          {linkLabel}
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
          />
        </Link>
      ) : null}
    </div>
  );
}
