"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/types/catalog";

export interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  categoryName: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string;
  imageAlt: string;
  stock: number;
  defaultColor: string | null;
  defaultSize: string | null;
}

export interface WishlistState {
  items: WishlistItem[];
  hydrated: boolean;
}

const STORAGE_KEY = "novaco-wishlist-v1";

const SERVER_STATE: WishlistState = {
  items: [],
  hydrated: false,
};

const listeners = new Set<() => void>();

function sanitizeItems(value: unknown): WishlistItem[] {
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  const items: WishlistItem[] = [];

  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Partial<WishlistItem>;

    if (
      typeof item.productId !== "string" ||
      !item.productId ||
      seen.has(item.productId) ||
      typeof item.slug !== "string" ||
      typeof item.name !== "string" ||
      typeof item.price !== "number" ||
      !Number.isFinite(item.price) ||
      item.price < 0
    ) {
      continue;
    }

    seen.add(item.productId);
    items.push({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      categoryName:
        typeof item.categoryName === "string" ? item.categoryName : "",
      price: item.price,
      compareAtPrice:
        typeof item.compareAtPrice === "number" &&
        Number.isFinite(item.compareAtPrice)
          ? item.compareAtPrice
          : null,
      imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : "",
      imageAlt: typeof item.imageAlt === "string" ? item.imageAlt : "",
      stock:
        typeof item.stock === "number" && Number.isFinite(item.stock)
          ? Math.max(0, Math.floor(item.stock))
          : 0,
      defaultColor:
        typeof item.defaultColor === "string" && item.defaultColor.trim()
          ? item.defaultColor
          : null,
      defaultSize:
        typeof item.defaultSize === "string" && item.defaultSize.trim()
          ? item.defaultSize
          : null,
    });
  }

  return items;
}

function readStoredItems(): WishlistItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

let state: WishlistState =
  typeof window === "undefined"
    ? SERVER_STATE
    : {
        items: readStoredItems(),
        hydrated: true,
      };

function persist(items: WishlistItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return;
  }
}

function emit() {
  for (const listener of [...listeners]) {
    listener();
  }
}

function commit(next: WishlistState) {
  state = next;
  persist(state.items);
  emit();
}

function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;

  if (!event.newValue) {
    state = { ...state, items: [] };
    emit();
    return;
  }

  try {
    state = { ...state, items: sanitizeItems(JSON.parse(event.newValue)) };
    emit();
  } catch {
    return;
  }
}

function subscribe(listener: () => void) {
  const wasEmpty = listeners.size === 0;
  listeners.add(listener);
  if (wasEmpty && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getSnapshot(): WishlistState {
  return state;
}

function getServerSnapshot(): WishlistState {
  return SERVER_STATE;
}

export function useWishlist(): WishlistState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function toWishlistItem(product: Product): WishlistItem {
  const image = product.images[0];

  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    categoryName: product.categoryName,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    imageUrl: image?.url ?? "",
    imageAlt: image?.alt ?? "",
    stock: product.stock,
    defaultColor: product.colors[0]?.name ?? null,
    defaultSize: product.sizes[0] ?? null,
  };
}

export function toggleWishlist(product: Product): void {
  const exists = state.items.some(
    (item) => item.productId === product.id,
  );
  const items = exists
    ? state.items.filter((item) => item.productId !== product.id)
    : [toWishlistItem(product), ...state.items];

  commit({ ...state, items });
}

export function removeFromWishlist(productId: string): void {
  const items = state.items.filter((item) => item.productId !== productId);
  if (items.length === state.items.length) return;
  commit({ ...state, items });
}

export function clearWishlist(): void {
  if (state.items.length === 0) return;
  commit({ ...state, items: [] });
}
