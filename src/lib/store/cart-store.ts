"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/types/catalog";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  categoryName: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string;
  imageAlt: string;
  color: string | null;
  size: string | null;
  quantity: number;
  stock: number;
}

export type AddToCartPayload = CartItem;

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  lastAddedKey: string | null;
}

const STORAGE_KEY = "novaco-cart-v1";

const SERVER_STATE: CartState = {
  items: [],
  isOpen: false,
  hydrated: false,
  lastAddedKey: null,
};

const listeners = new Set<() => void>();

export function getCartItemKey(
  productId: string,
  color: string | null,
  size: string | null,
): string {
  return `${productId}::${color ?? ""}::${size ?? ""}`;
}

function sanitizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];

  const map = new Map<string, CartItem>();

  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Partial<CartItem>;

    if (
      typeof item.productId !== "string" ||
      !item.productId ||
      typeof item.slug !== "string" ||
      typeof item.name !== "string" ||
      typeof item.price !== "number" ||
      !Number.isFinite(item.price) ||
      item.price < 0
    ) {
      continue;
    }

    const color =
      typeof item.color === "string" && item.color.trim()
        ? item.color.trim()
        : null;
    const size =
      typeof item.size === "string" && item.size.trim()
        ? item.size.trim()
        : null;
    const stock =
      typeof item.stock === "number" && Number.isFinite(item.stock)
        ? Math.max(0, Math.floor(item.stock))
        : 0;
    const maxQuantity = Math.max(1, stock);
    const quantity =
      typeof item.quantity === "number" && Number.isFinite(item.quantity)
        ? Math.min(Math.max(1, Math.floor(item.quantity)), maxQuantity)
        : 1;

    const normalized: CartItem = {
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
      color,
      size,
      quantity,
      stock,
    };

    const key = getCartItemKey(normalized.productId, color, size);
    const existing = map.get(key);
    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + normalized.quantity,
        maxQuantity,
      );
    } else {
      map.set(key, normalized);
    }
  }

  return [...map.values()];
}

function readStoredItems(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

let state: CartState =
  typeof window === "undefined"
    ? SERVER_STATE
    : {
        items: readStoredItems(),
        isOpen: false,
        hydrated: true,
        lastAddedKey: null,
      };

function persist(items: CartItem[]) {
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

function commit(
  next: CartState,
  options: { persistItems?: boolean } = {},
) {
  state = next;
  if (options.persistItems) {
    persist(state.items);
  }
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

function getSnapshot(): CartState {
  return state;
}

function getServerSnapshot(): CartState {
  return SERVER_STATE;
}

export function useCart(): CartState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function addToCart(payload: AddToCartPayload): void {
  const stock = Math.max(0, Math.floor(payload.stock));
  const quantity = Math.floor(payload.quantity);
  if (!payload.productId || stock <= 0 || quantity <= 0) return;

  const color = payload.color?.trim() ? payload.color.trim() : null;
  const size = payload.size?.trim() ? payload.size.trim() : null;
  const key = getCartItemKey(payload.productId, color, size);
  const maxQuantity = Math.max(1, stock);
  const existing = state.items.find(
    (item) =>
      getCartItemKey(item.productId, item.color, item.size) === key,
  );

  const items: CartItem[] = existing
    ? state.items.map((item) =>
        item === existing
          ? {
              ...item,
              slug: payload.slug,
              name: payload.name,
              categoryName: payload.categoryName,
              price: payload.price,
              compareAtPrice: payload.compareAtPrice,
              imageUrl: payload.imageUrl,
              imageAlt: payload.imageAlt,
              stock,
              quantity: Math.min(existing.quantity + quantity, maxQuantity),
            }
          : item,
      )
    : [
        ...state.items,
        {
          productId: payload.productId,
          slug: payload.slug,
          name: payload.name,
          categoryName: payload.categoryName,
          price: payload.price,
          compareAtPrice: payload.compareAtPrice,
          imageUrl: payload.imageUrl,
          imageAlt: payload.imageAlt,
          color,
          size,
          quantity: Math.min(quantity, maxQuantity),
          stock,
        },
      ];

  commit(
    {
      ...state,
      items,
      isOpen: true,
      hydrated: true,
      lastAddedKey: key,
    },
    { persistItems: true },
  );
}

export function addProductToCart(
  product: Product,
  options: { color: string | null; size: string | null; quantity: number },
): void {
  const image = product.images[0];

  addToCart({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    categoryName: product.categoryName,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    imageUrl: image?.url ?? "",
    imageAlt: image?.alt ?? "",
    color: options.color,
    size: options.size,
    quantity: options.quantity,
    stock: product.stock,
  });
}

export function updateCartQuantity(key: string, quantity: number): void {
  let changed = false;

  const items = state.items.map((item) => {
    if (getCartItemKey(item.productId, item.color, item.size) !== key) {
      return item;
    }

    const nextQuantity = Math.min(
      Math.max(1, Math.floor(quantity) || 1),
      Math.max(1, item.stock),
    );
    if (nextQuantity === item.quantity) return item;

    changed = true;
    return { ...item, quantity: nextQuantity };
  });

  if (!changed) return;
  commit({ ...state, items }, { persistItems: true });
}

export function removeFromCart(key: string): void {
  const items = state.items.filter(
    (item) => getCartItemKey(item.productId, item.color, item.size) !== key,
  );
  if (items.length === state.items.length) return;
  commit({ ...state, items }, { persistItems: true });
}

export function clearCart(): void {
  if (state.items.length === 0) return;
  commit({ ...state, items: [], lastAddedKey: null }, { persistItems: true });
}

export function openCart(): void {
  if (state.isOpen) return;
  commit({ ...state, isOpen: true, lastAddedKey: null });
}

export function closeCart(): void {
  if (!state.isOpen) return;
  commit({ ...state, isOpen: false });
}

export function clearLastAdded(): void {
  if (state.lastAddedKey === null) return;
  commit({ ...state, lastAddedKey: null });
}
