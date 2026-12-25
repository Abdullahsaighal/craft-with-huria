"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { toggleWishlist, useWishlist } from "@/lib/store/wishlist-store";
import type { Product } from "@/types/catalog";

interface WishlistButtonProps {
  product: Product;
  variant?: "icon" | "labeled";
  className?: string;
}

export function WishlistButton({
  product,
  variant = "icon",
  className = "",
}: WishlistButtonProps) {
  const { items, hydrated } = useWishlist();
  const reduceMotion = useReducedMotion();
  const active =
    hydrated && items.some((item) => item.productId === product.id);
  const label = active
    ? `Remove ${product.name} from wishlist`
    : `Add ${product.name} to wishlist`;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-label={label}
        aria-pressed={active}
        title={active ? "Remove from wishlist" : "Save to wishlist"}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-line/70 bg-white/95 text-ink shadow-card backdrop-blur transition-colors hover:border-danger/40 hover:text-danger ${
          active ? "border-danger/30 text-danger" : ""
        } ${className}`}
      >
        <motion.span
          key={active ? "on" : "off"}
          initial={reduceMotion ? false : { scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
        >
          <Heart
            aria-hidden="true"
            className={`h-4 w-4 ${active ? "fill-current" : ""}`}
          />
        </motion.span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(product)}
      aria-pressed={active}
      className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors ${
        active
          ? "border-danger/30 bg-danger/5 text-danger"
          : "border-line bg-white text-ink hover:border-danger/40 hover:text-danger"
      } ${className}`}
    >
      <Heart
        aria-hidden="true"
        className={`h-4 w-4 ${active ? "fill-current" : ""}`}
      />
      {active ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}
