"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  X,
  ZoomIn,
} from "lucide-react";
import { trapTabKey } from "@/lib/a11y/focus";
import type { ProductImage } from "@/types/catalog";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  isNew: boolean;
  isBestSeller: boolean;
  outOfStock: boolean;
}

export function ProductGallery({
  images,
  productName,
  isNew,
  isBestSeller,
  outOfStock,
}: ProductGalleryProps) {
  const reduceMotion = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [hoverZoom, setHoverZoom] = useState(false);

  const total = images.length;
  const safeActive = total > 0 ? Math.min(active, total - 1) : 0;
  const image = total > 0 ? images[safeActive] : null;

  const showPrev = useCallback(() => {
    if (total <= 1) return;
    setActive((index) => (index - 1 + total) % total);
  }, [total]);

  const showNext = useCallback(() => {
    if (total <= 1) return;
    setActive((index) => (index + 1) % total);
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowLeft") {
        showPrev();
      } else if (event.key === "ArrowRight") {
        showNext();
      } else if (event.key === "Tab") {
        trapTabKey(event, lightboxRef.current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, showNext, showPrev]);

  if (!image) {
    return (
      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-3xl border border-line bg-sand text-ink-soft">
        <ImageOff aria-hidden="true" className="h-8 w-8" />
        <span className="text-sm font-medium">No image available</span>
      </div>
    );
  }

  return (
    <div>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setLightboxOpen(true)}
        onPointerMove={(event) => {
          if (reduceMotion || event.pointerType !== "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          setZoomOrigin({
            x: ((event.clientX - rect.left) / rect.width) * 100,
            y: ((event.clientY - rect.top) / rect.height) * 100,
          });
          setHoverZoom(true);
        }}
        onPointerLeave={() => setHoverZoom(false)}
        aria-label={`Zoom image of ${productName}`}
        className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-3xl border border-line/70 bg-sand"
      >
        <Image
          src={image.url}
          alt={image.alt || productName}
          fill
          priority={safeActive === 0}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 ease-out"
          style={{
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
            transform: hoverZoom && !reduceMotion ? "scale(2)" : "scale(1)",
          }}
        />

        <span className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {isNew ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand shadow-sm">
              New
            </span>
          ) : null}
          {isBestSeller ? (
            <span className="rounded-full bg-accent-dark px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
              Best Seller
            </span>
          ) : null}
        </span>

        {outOfStock ? (
          <span className="absolute inset-0 flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white">
              Out of stock
            </span>
          </span>
        ) : null}

        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-brand opacity-0 shadow-card transition-opacity duration-300 group-hover:opacity-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          Zoom
        </span>
      </button>

      {total > 1 ? (
        <ul
          aria-label="Product images"
          className="mt-4 grid list-none grid-cols-4 gap-3 sm:grid-cols-5"
        >
          {images.map((thumb, index) => {
            const selected = index === safeActive;
            return (
              <li key={`${thumb.url}-${index}`}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show image ${index + 1} of ${total}`}
                  aria-current={selected ? "true" : undefined}
                  className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 bg-sand transition-colors ${
                    selected
                      ? "border-brand"
                      : "border-transparent hover:border-line"
                  }`}
                >
                  <Image
                    src={thumb.url}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} image viewer`}
            className="on-dark fixed inset-0 z-[70] flex flex-col bg-ink/95"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-4 text-white sm:px-6">
              <p className="truncate text-sm font-medium">
                {productName}
                {total > 1 ? (
                  <span className="ml-2 text-white/70">
                    {safeActive + 1} / {total}
                  </span>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                autoFocus
                aria-label="Close image viewer"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 pb-6 sm:px-10">
              <div className="relative h-[72vh] w-full max-w-4xl sm:h-[78vh]">
                <Image
                  key={image.url}
                  src={image.url}
                  alt={image.alt || productName}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>

              {total > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
                  >
                    <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
                  >
                    <ChevronRight aria-hidden="true" className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
