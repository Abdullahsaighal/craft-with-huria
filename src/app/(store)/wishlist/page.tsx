import type { Metadata } from "next";
import { WishlistPageContent } from "@/components/wishlist/wishlist-page-content";

export const metadata: Metadata = {
  title: "Your Wishlist",
  description:
    "Your saved Craft with Huria products, ready to add to cart when you are.",
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return <WishlistPageContent />;
}
