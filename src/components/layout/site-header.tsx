"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  MessageCircle,
  PackageSearch,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";
import { trapTabKey } from "@/lib/a11y/focus";
import {
  getCartCount,
  openCart,
  useCart,
} from "@/lib/store/cart-store";
import { useWishlist } from "@/lib/store/wishlist-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type { Category, Product } from "@/types/catalog";

const iconButtonClass =
  "h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-soft hover:text-brand";

function SearchForm({
  id,
  className = "",
  onSubmitted,
}: {
  id: string;
  className?: string;
  onSubmitted?: () => void;
}) {
  return (
    <form
      action="/shop"
      method="get"
      role="search"
      className={className}
      onSubmit={onSubmitted}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
        />
        <input
          id={id}
          type="search"
          name="q"
          placeholder="Search products…"
          autoComplete="off"
          className="h-10 w-full rounded-full border border-line bg-white/85 pl-10 pr-4 text-sm text-ink placeholder:text-ink-soft/80 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
        />
      </div>
    </form>
  );
}

export function SiteHeader({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  const {
    items: cartItems,
    hydrated: cartHydrated,
    isOpen: cartOpen,
  } = useCart();
  const { items: wishlistItems, hydrated: wishlistHydrated } = useWishlist();
  const cartCount = cartHydrated ? getCartCount(cartItems) : 0;
  const wishlistCount = wishlistHydrated ? wishlistItems.length : 0;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      trapTabKey(event, menuRef.current);
    };

    const trigger = menuTriggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-sand-light/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-3 lg:h-[72px]">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={`${iconButtonClass} -ml-2 inline-flex lg:hidden`}
          >
            <Menu aria-hidden="true" className="h-5 w-5" />
          </button>
          <Logo />
        </div>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {siteConfig.nav.map((item) => {
            const active =
              !item.href.includes("?") && isActive(item.href);
            const linkClass = `relative rounded-full px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "text-brand"
                : "text-ink/80 hover:bg-brand-soft/60 hover:text-brand"
            }`;

            if (item.href === "/shop") {
              return (
                <div
                  key={item.href}
                  className="group"
                  onMouseEnter={() => setMegaOpen(true)}
                  onMouseLeave={() => setMegaOpen(false)}
                  onFocus={() => setMegaOpen(true)}
                  onBlur={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget as Node | null,
                      )
                    ) {
                      setMegaOpen(false);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setMegaOpen(false);
                  }}
                >
                  <Link
                    href={item.href}
                    aria-haspopup="true"
                    aria-expanded={megaOpen}
                    aria-controls="shop-mega-menu"
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMegaOpen(false)}
                    className={`${linkClass} inline-flex items-center gap-1`}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        megaOpen ? "rotate-180" : ""
                      }`}
                    />
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent"
                      />
                    ) : null}
                  </Link>

                  <div
                    id="shop-mega-menu"
                    className={`absolute inset-x-0 top-full z-50 pt-2 transition duration-200 ease-out ${
                      megaOpen
                        ? "visible translate-y-0 opacity-100"
                        : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <div className="container-page">
                      <div className="overflow-hidden rounded-2xl border border-line bg-sand-light shadow-[0_24px_60px_-20px_rgba(31,41,55,0.35)]">
                        <div className="grid gap-x-6 gap-y-7 p-6 lg:grid-cols-4">
                          {categories.map((category) => {
                            const categoryProducts = products.filter(
                              (product) =>
                                product.categorySlug === category.slug,
                            );

                            return (
                              <div key={category.slug}>
                                <Link
                                  href={`/shop?category=${category.slug}`}
                                  onClick={() => setMegaOpen(false)}
                                  className="flex items-center justify-between gap-2 border-b border-line pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand transition-colors hover:text-brand-dark"
                                >
                                  <span className="truncate">
                                    {category.name}
                                  </span>
                                  <ArrowRight
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                </Link>
                                <ul className="mt-2 space-y-0.5">
                                  {categoryProducts.map((product) => (
                                    <li key={product.id}>
                                      <Link
                                        href={`/product/${product.slug}`}
                                        onClick={() => setMegaOpen(false)}
                                        className="-mx-2 block rounded-lg px-2 py-1.5 text-[13px] font-medium leading-snug text-ink transition-colors hover:bg-white/80 hover:text-brand"
                                      >
                                        {product.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white/60 px-6 py-3">
                          <p className="text-xs text-ink-soft sm:text-sm">
                            Handmade gifts &amp; bouquets —{" "}
                            {siteConfig.advancePaymentPercent}% advance, rest
                            Cash on Delivery
                          </p>
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium">
                            <Link
                              href="/shop?sort=new"
                              onClick={() => setMegaOpen(false)}
                              className="text-brand transition-colors hover:text-brand-dark"
                            >
                              New Arrivals
                            </Link>
                            <Link
                              href="/shop?sort=best-selling"
                              onClick={() => setMegaOpen(false)}
                              className="text-brand transition-colors hover:text-brand-dark"
                            >
                              Best Sellers
                            </Link>
                            <Link
                              href="/shop"
                              onClick={() => setMegaOpen(false)}
                              className="inline-flex items-center gap-1 text-brand transition-colors hover:text-brand-dark"
                            >
                              View all products
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={linkClass}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <SearchForm
            id="header-search"
            className="mr-1 hidden w-52 xl:block"
          />
          <Link
            href="/shop"
            aria-label="Search products"
            className={`${iconButtonClass} inline-flex xl:hidden`}
          >
            <Search aria-hidden="true" className="h-5 w-5" />
          </Link>
          <Link
            href="/track-order"
            aria-label="Track your order"
            title="Track your order"
            aria-current={isActive("/track-order") ? "page" : undefined}
            className={`${iconButtonClass} hidden sm:inline-flex ${
              isActive("/track-order") ? "bg-brand-soft text-brand" : ""
            }`}
          >
            <PackageSearch aria-hidden="true" className="h-5 w-5" />
          </Link>
          <Link
            href="/wishlist"
            aria-label={
              wishlistCount > 0
                ? `Wishlist, ${wishlistCount} ${
                    wishlistCount === 1 ? "item" : "items"
                  } saved`
                : "Wishlist"
            }
            className={`${iconButtonClass} relative hidden sm:inline-flex`}
          >
            <Heart aria-hidden="true" className="h-5 w-5" />
            {wishlistCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white"
              >
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label={
              cartCount > 0
                ? `Open cart, ${cartCount} ${
                    cartCount === 1 ? "item" : "items"
                  }`
                : "Open cart"
            }
            aria-haspopup="dialog"
            aria-expanded={cartOpen}
            className={`${iconButtonClass} relative inline-flex`}
          >
            <ShoppingBag aria-hidden="true" className="h-5 w-5" />
            {cartCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-dark px-1 text-[10px] font-bold leading-none text-white"
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-50 h-dvh overscroll-contain lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className="absolute inset-0 h-full w-full cursor-default bg-ink/45 backdrop-blur-[2px]"
            />
            <motion.aside
              ref={menuRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="absolute right-0 top-0 flex h-full max-h-dvh w-[88%] max-w-sm flex-col bg-sand-light shadow-2xl"
              initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
              animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
              transition={{
                duration: reduceMotion ? 0.15 : 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="flex h-16 items-center justify-between border-b border-line px-5">
                <Logo />
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close menu"
                  autoFocus
                  className={`${iconButtonClass} inline-flex`}
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
                <SearchForm
                  id="mobile-search"
                  onSubmitted={closeMenu}
                />

                <nav aria-label="Mobile navigation" className="mt-5">
                  <ul className="space-y-1">
                    {siteConfig.nav.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={closeMenu}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                              active
                                ? "bg-brand-soft text-brand"
                                : "text-ink hover:bg-brand-soft/60 hover:text-brand"
                            }`}
                          >
                            {item.label}
                            <ChevronRight
                              aria-hidden="true"
                              className="h-4 w-4 text-ink-soft"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <Link
                  href="/track-order"
                  onClick={closeMenu}
                  aria-current={isActive("/track-order") ? "page" : undefined}
                  className={`mt-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive("/track-order")
                      ? "border-brand/30 bg-brand-soft text-brand"
                      : "border-accent/25 bg-accent-soft/50 text-ink hover:border-accent/50 hover:bg-accent-soft"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <PackageSearch
                      aria-hidden="true"
                      className="h-4 w-4 text-brand"
                    />
                    Track Your Order
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand">
                    Live status
                    <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                </Link>

                {categories.length > 0 ? (
                  <div className="mt-6">
                    <p className="px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
                      All products
                    </p>
                    <div className="mt-2 space-y-4">
                      {categories.map((category) => {
                        const categoryProducts = products.filter(
                          (product) =>
                            product.categorySlug === category.slug,
                        );

                        return (
                          <div key={category.slug}>
                            <Link
                              href={`/shop?category=${category.slug}`}
                              onClick={closeMenu}
                              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft/60"
                            >
                              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sand">
                                {category.imageUrl ? (
                                  <Image
                                    src={category.imageUrl}
                                    alt=""
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                ) : null}
                              </span>
                              <span className="flex-1 truncate">
                                {category.name}
                              </span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-4 w-4 shrink-0"
                              />
                            </Link>
                            <ul className="mt-1 space-y-0.5 pl-3">
                              {categoryProducts.map((product) => (
                                <li key={product.id}>
                                  <Link
                                    href={`/product/${product.slug}`}
                                    onClick={closeMenu}
                                    className="block rounded-xl px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-brand-soft/60 hover:text-brand"
                                  >
                                    {product.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                <div className="mt-6">
                  <Link
                    href="/wishlist"
                    onClick={closeMenu}
                    className="flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-brand-soft/60 hover:text-brand"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Heart aria-hidden="true" className="h-4 w-4" />
                      My Wishlist
                    </span>
                    {wishlistCount > 0 ? (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger/10 px-1.5 text-[11px] font-semibold text-danger">
                        {wishlistCount}
                      </span>
                    ) : null}
                  </Link>
                </div>
              </div>

              <div className="border-t border-line px-5 py-4">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-whatsapp text-sm font-semibold text-white transition-colors hover:bg-whatsapp-dark"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
                <p className="mt-3 text-center text-xs text-ink-soft">
                  {siteConfig.contact.hours}
                </p>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
