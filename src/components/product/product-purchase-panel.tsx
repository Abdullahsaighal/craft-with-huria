"use client";

import { useEffect, useId, useState } from "react";
import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { addProductToCart } from "@/lib/store/cart-store";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type { Product } from "@/types/catalog";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const groupId = useId();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? "",
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const maxQuantity = Math.max(1, product.stock);

  const compareAtPrice =
    product.compareAtPrice !== null && product.compareAtPrice > product.price
      ? product.compareAtPrice
      : null;
  const discountPercent = compareAtPrice
    ? Math.round((1 - product.price / compareAtPrice) * 100)
    : 0;

  const stockLabel = outOfStock
    ? "Out of stock"
    : lowStock
      ? `Only ${product.stock} left in stock`
      : "In stock";
  const stockDotClass = outOfStock
    ? "bg-danger"
    : lowStock
      ? "bg-accent"
      : "bg-success";
  const stockTextClass = outOfStock
    ? "text-danger"
    : lowStock
      ? "text-accent-dark"
      : "text-success";

  const productUrl = `${siteConfig.url.replace(/\/+$/, "")}/product/${product.slug}`;
  const orderLines = [
    `Hello ${siteConfig.name}, I would like to order:`,
    `Product: ${product.name}`,
    selectedColor ? `Colour: ${selectedColor}` : null,
    selectedSize ? `Size: ${selectedSize}` : null,
    `Quantity: ${quantity}`,
    `Price: ${formatPrice(product.price)} each`,
    `Link: ${productUrl}`,
  ].filter((line): line is string => Boolean(line));

  const whatsappHref = outOfStock
    ? getWhatsAppUrl(
        `Hello ${siteConfig.name}, please let me know when ${product.name} is back in stock. Link: ${productUrl}`,
      )
    : getWhatsAppUrl(orderLines.join("\n"));

  return (
    <div>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
        <span className="text-2xl font-semibold text-ink sm:text-3xl">
          {formatPrice(product.price)}
        </span>
        {compareAtPrice ? (
          <>
            <span className="text-base text-ink-soft line-through">
              {formatPrice(compareAtPrice)}
            </span>
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-dark">
              Save {discountPercent}%
            </span>
          </>
        ) : null}
      </div>

      <p className="mt-3 flex items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          className={`inline-flex h-2.5 w-2.5 rounded-full ${stockDotClass}`}
        />
        <span className={`font-semibold ${stockTextClass}`}>{stockLabel}</span>
      </p>

      {product.colors.length > 0 ? (
        <fieldset className="mt-7">
          <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Colour
            {selectedColor ? (
              <span className="ml-2 font-semibold normal-case tracking-normal text-ink">
                — {selectedColor}
              </span>
            ) : null}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.colors.map((color, index) => {
              const inputId = `${groupId}-color-${index}`;
              const checked = selectedColor === color.name;
              return (
                <label
                  key={color.name}
                  htmlFor={inputId}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent has-[:focus-visible]:ring-offset-2 ${
                    checked
                      ? "border-brand bg-brand-soft font-semibold text-brand"
                      : "border-line bg-white text-ink hover:border-brand/40"
                  }`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={`${groupId}-color`}
                    value={color.name}
                    checked={checked}
                    onChange={() => setSelectedColor(color.name)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 rounded-full border border-black/10"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.name}
                  {checked ? (
                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {product.sizes.length > 0 ? (
        <fieldset className="mt-7">
          <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Size
            {selectedSize ? (
              <span className="ml-2 font-semibold normal-case tracking-normal text-ink">
                — {selectedSize}
              </span>
            ) : null}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.sizes.map((size, index) => {
              const inputId = `${groupId}-size-${index}`;
              const checked = selectedSize === size;
              return (
                <label
                  key={size}
                  htmlFor={inputId}
                  className={`inline-flex min-w-14 cursor-pointer items-center justify-center rounded-xl border px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent has-[:focus-visible]:ring-offset-2 ${
                    checked
                      ? "border-brand bg-brand font-semibold text-white shadow-soft"
                      : "border-line bg-white text-ink hover:border-brand/40"
                  }`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={`${groupId}-size`}
                    value={size}
                    checked={checked}
                    onChange={() => setSelectedSize(size)}
                    className="sr-only"
                  />
                  {size}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {!outOfStock ? (
        <div className="mt-7">
          <p
            id={`${groupId}-qty-label`}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft"
          >
            Quantity
          </p>
          <div
            role="group"
            aria-labelledby={`${groupId}-qty-label`}
            className="mt-3 inline-flex items-center rounded-full border border-line bg-white p-1"
          >
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus aria-hidden="true" className="h-4 w-4" />
            </button>
            <span
              aria-live="polite"
              className="w-10 text-center text-sm font-semibold text-ink"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((value) => Math.min(maxQuantity, value + 1))
              }
              disabled={quantity >= maxQuantity}
              aria-label="Increase quantity"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          {lowStock ? (
            <p className="mt-2 text-xs text-accent-dark">
              Order soon — only {product.stock} left.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => {
              addProductToCart(product, {
                color: selectedColor || null,
                size: selectedSize || null,
                quantity,
              });
              setJustAdded(true);
            }}
            disabled={outOfStock}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-ink/30 sm:w-auto sm:min-w-56"
          >
            {justAdded && !outOfStock ? (
              <Check aria-hidden="true" className="h-4 w-4" />
            ) : (
              <ShoppingBag aria-hidden="true" className="h-4 w-4" />
            )}
            {outOfStock
              ? "Out of Stock"
              : justAdded
                ? "Added to Cart"
                : "Add to Cart"}
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-whatsapp/50 bg-white px-6 text-sm font-semibold text-whatsapp-dark transition-colors hover:bg-whatsapp hover:text-white sm:w-auto"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" />
            {outOfStock
              ? "Ask when it's back in stock"
              : "Order on WhatsApp"}
          </a>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-ink-soft">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-brand"
          />
          <span>
            {siteConfig.advancePaymentPercent}% advance payment is required to
            confirm every order — remaining{" "}
            {100 - siteConfig.advancePaymentPercent}% is Cash on Delivery.
            We&apos;ll share payment details on WhatsApp.
          </span>
        </p>
      </div>
    </div>
  );
}
