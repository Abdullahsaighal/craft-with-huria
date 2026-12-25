import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

interface LogoProps {
  tone?: "dark" | "light";
  className?: string;
}

export function Logo({ tone = "dark", className = "" }: LogoProps) {
  const primary = tone === "light" ? "text-white" : "text-brand";
  const secondary = tone === "light" ? "text-sand/85" : "text-ink";

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — Home`}
      className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}
    >
      <Image
        src="/logo.png"
        alt=""
        width={512}
        height={512}
        loading="eager"
        sizes="44px"
        className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11"
      />
      <span className="whitespace-nowrap font-display text-xl font-semibold leading-none tracking-tight sm:text-[22px]">
        <span className={`${secondary} font-medium transition-colors`}>
          Craft with{" "}
        </span>
        <span className={`${primary} transition-colors`}>Huria</span>
      </span>
    </Link>
  );
}
