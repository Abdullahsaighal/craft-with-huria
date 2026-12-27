import { Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

export function MarqueeRibbon({
  freeDeliveryThreshold,
}: {
  freeDeliveryThreshold: number;
}) {
  const freeDeliveryText =
    freeDeliveryThreshold > 0
      ? `Free delivery over ${formatPrice(freeDeliveryThreshold)}`
      : "Free delivery on every order";

  const items = [
    "Handmade with love",
    "Personalised names & messages",
    `${siteConfig.advancePaymentPercent}% advance · Cash on Delivery across Pakistan`,
    freeDeliveryText,
    "7-day easy returns",
    "Gift-ready packaging",
  ];

  const group = (hidden: boolean) => (
    <div
      aria-hidden={hidden ? "true" : undefined}
      className="flex shrink-0 items-center gap-8 pr-8"
    >
      {items.map((item) => (
        <span
          key={item}
          className="inline-flex items-center gap-2.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.22em] text-sand/85"
        >
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
          {item}
        </span>
      ))}
    </div>
  );

  return (
    <section
      aria-label="Store highlights"
      className="on-dark relative overflow-hidden border-y border-white/10 bg-gradient-to-r from-brand-dark via-brand to-brand-dark bg-[length:200%_100%] py-3.5 animate-gradient"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots-light opacity-15"
      />
      <div className="marquee-mask relative overflow-hidden">
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
          {group(false)}
          {group(true)}
        </div>
      </div>
    </section>
  );
}
