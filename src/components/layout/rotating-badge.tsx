import { HandHeart } from "lucide-react";

export function RotatingBadge({
  id = "rotating-badge",
  className = "",
}: {
  id?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative inline-flex h-24 w-24 items-center justify-center rounded-full border border-white/25 bg-brand-dark/55 shadow-card backdrop-blur-md ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full animate-spin-slow text-white"
      >
        <defs>
          <path
            id={id}
            d="M 60,60 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
            fill="none"
          />
        </defs>
        <text className="fill-current text-[8.5px] font-semibold uppercase tracking-[0.12em]">
          <textPath href={`#${id}`} startOffset="0%">
            Handmade with love · Craft with Huria ·
          </textPath>
        </text>
      </svg>
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-brand/90 text-accent shadow-card">
        <HandHeart className="h-5 w-5" />
      </span>
    </div>
  );
}
