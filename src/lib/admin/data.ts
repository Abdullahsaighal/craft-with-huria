import "server-only";

import { connection } from "next/server";
import { getAdminClient } from "@/lib/admin/client";
import { isUuid } from "@/lib/orders/lookup";
import type { ProductColor } from "@/types/catalog";
import {
  orderStatuses,
  paymentStatuses,
  type OrderStatus,
  type PaymentStatus,
} from "@/types/orders";
import type {
  AdminCategory,
  AdminCoupon,
  AdminDashboardData,
  AdminOrderDetails,
  AdminOrderSummary,
  AdminProduct,
  AdminProductImage,
  AdminProductListItem,
  AdminReview,
  AdminReviewCounts,
  AdminSettings,
  OrderFilter,
  ReviewFilter,
} from "@/types/admin";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number | null;
}

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  short_description: string | null;
  description: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  stock: number | null;
  sizes: string[] | null;
  colors: unknown;
  is_featured: boolean | null;
  is_new: boolean | null;
  is_best_seller: boolean | null;
  is_active: boolean | null;
  created_at: string;
  updated_at: string;
}

interface ProductImageRow {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number | null;
  created_at: string;
}

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  province: string | null;
  postal_code: string | null;
  country: string;
  notes: string | null;
  payment_method: string;
  payment_status: string;
  order_status: string;
  subtotal: number | string;
  discount_amount: number | string;
  delivery_fee: number | string;
  total: number | string;
  coupon_code: string | null;
  created_at: string;
  updated_at: string;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string | null;
  image_url: string | null;
  unit_price: number | string;
  quantity: number;
  selected_size: string | null;
  selected_color: string | null;
  line_total: number | string;
}

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discount_type: string;
  discount_value: number | string;
  min_order_amount: number | string;
  max_discount_amount: number | string | null;
  is_active: boolean;
  starts_at: string | null;
  expires_at: string | null;
  usage_limit: number | null;
  used_count: number | null;
  created_at: string;
}

interface ReviewRow {
  id: string;
  product_id: string;
  customer_name: string;
  customer_email: string | null;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
  approved_at: string | null;
  products:
    | { name: string | null; slug: string | null }
    | { name: string | null; slug: string | null }[]
    | null;
}

interface SettingsRow {
  delivery_fee: number | string;
  free_delivery_threshold: number | string;
  updated_at: string | null;
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toOrderStatus(value: unknown): OrderStatus {
  return (orderStatuses as readonly string[]).includes(String(value))
    ? (value as OrderStatus)
    : "pending";
}

function toPaymentStatus(value: unknown): PaymentStatus {
  return (paymentStatuses as readonly string[]).includes(String(value))
    ? (value as PaymentStatus)
    : "pending";
}

function toPaymentMethod(value: unknown): "cod" | "bank_transfer" {
  return value === "bank_transfer" ? "bank_transfer" : "cod";
}

function normalizeColors(value: unknown): ProductColor[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const name = (entry as { name?: unknown }).name;
    const hex = (entry as { hex?: unknown }).hex;
    if (typeof name !== "string" || typeof hex !== "string") return [];
    const cleanName = name.trim();
    const cleanHex = hex.trim();
    if (!cleanName || !cleanHex) return [];
    return [{ name: cleanName, hex: cleanHex }];
  });
}

function normalizeSizes(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function mapImageRow(row: ProductImageRow): AdminProductImage {
  return {
    id: row.id,
    productId: row.product_id,
    url: row.url,
    alt: row.alt?.trim() ?? "",
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at,
  };
}

function productImageOrder(a: AdminProductImage, b: AdminProductImage): number {
  if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
  return a.createdAt.localeCompare(b.createdAt);
}

export async function listProductItems(): Promise<AdminProductListItem[]> {
  await connection();
  const supabase = await getAdminClient();

  const [productsResult, imagesResult, categoriesResult] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, slug, category_id, price, stock, is_active, is_featured, is_new, is_best_seller",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("product_images")
      .select("id, product_id, url, alt, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("categories").select("id, name"),
  ]);

  const firstError =
    productsResult.error ?? imagesResult.error ?? categoriesResult.error;
  if (firstError) {
    throw new Error(`Could not load products: ${firstError.message}`);
  }

  const categoryNames = new Map(
    ((categoriesResult.data ?? []) as { id: string; name: string }[]).map(
      (row) => [row.id, row.name],
    ),
  );
  const coverByProduct = new Map<string, { url: string; alt: string }>();
  for (const image of (imagesResult.data ?? []) as ProductImageRow[]) {
    if (!image.url || coverByProduct.has(image.product_id)) continue;
    coverByProduct.set(image.product_id, {
      url: image.url,
      alt: image.alt?.trim() ?? "",
    });
  }

  return (
    (productsResult.data ?? []) as {
      id: string;
      name: string;
      slug: string;
      category_id: string | null;
      price: number | string;
      stock: number | null;
      is_active: boolean | null;
      is_featured: boolean | null;
      is_new: boolean | null;
      is_best_seller: boolean | null;
    }[]
  ).map((row) => {
    const cover = coverByProduct.get(row.id);
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      categoryId: row.category_id,
      categoryName: row.category_id
        ? (categoryNames.get(row.category_id) ?? "Uncategorised")
        : "Uncategorised",
      price: toNumber(row.price),
      stock: Math.max(0, Math.floor(toNumber(row.stock))),
      isActive: Boolean(row.is_active),
      isFeatured: Boolean(row.is_featured),
      isNew: Boolean(row.is_new),
      isBestSeller: Boolean(row.is_best_seller),
      imageUrl: cover?.url ?? null,
      imageAlt: cover?.alt ?? "",
    };
  });
}

export async function getProductById(id: string): Promise<AdminProduct | null> {
  if (!isUuid(id)) return null;
  await connection();
  const supabase = await getAdminClient();

  const [productResult, imagesResult, categoriesResult] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, slug, category_id, short_description, description, price, compare_at_price, stock, sizes, colors, is_featured, is_new, is_best_seller, is_active, created_at, updated_at",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("product_images")
      .select("id, product_id, url, alt, sort_order, created_at")
      .eq("product_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("categories").select("id, name"),
  ]);

  const firstError =
    productResult.error ?? imagesResult.error ?? categoriesResult.error;
  if (firstError) {
    throw new Error(`Could not load product: ${firstError.message}`);
  }

  const row = productResult.data as ProductRow | null;
  if (!row) return null;

  const categoryNames = new Map(
    ((categoriesResult.data ?? []) as { id: string; name: string }[]).map(
      (entry) => [entry.id, entry.name],
    ),
  );

  const images = ((imagesResult.data ?? []) as ProductImageRow[])
    .map(mapImageRow)
    .sort(productImageOrder);

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    categoryId: row.category_id,
    categoryName: row.category_id
      ? (categoryNames.get(row.category_id) ?? "Uncategorised")
      : "Uncategorised",
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    price: toNumber(row.price),
    compareAtPrice: toNullableNumber(row.compare_at_price),
    stock: Math.max(0, Math.floor(toNumber(row.stock))),
    sizes: normalizeSizes(row.sizes),
    colors: normalizeColors(row.colors),
    isFeatured: Boolean(row.is_featured),
    isNew: Boolean(row.is_new),
    isBestSeller: Boolean(row.is_best_seller),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    images,
  };
}

export async function listCategories(): Promise<AdminCategory[]> {
  await connection();
  const supabase = await getAdminClient();

  const [categoriesResult, productsResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, description, image_url, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("products").select("category_id"),
  ]);

  const firstError = categoriesResult.error ?? productsResult.error;
  if (firstError) {
    throw new Error(`Could not load categories: ${firstError.message}`);
  }

  const counts = new Map<string, number>();
  for (const row of (productsResult.data ?? []) as {
    category_id: string | null;
  }[]) {
    if (!row.category_id) continue;
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return ((categoriesResult.data ?? []) as CategoryRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    imageUrl: row.image_url,
    sortOrder: row.sort_order ?? 0,
    productCount: counts.get(row.id) ?? 0,
  }));
}

export async function getCategoryById(
  id: string,
): Promise<AdminCategory | null> {
  if (!isUuid(id)) return null;
  await connection();
  const supabase = await getAdminClient();

  const [categoryResult, countResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, description, image_url, sort_order")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id),
  ]);

  const firstError = categoryResult.error ?? countResult.error;
  if (firstError) {
    throw new Error(`Could not load category: ${firstError.message}`);
  }

  const row = categoryResult.data as CategoryRow | null;
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    imageUrl: row.image_url,
    sortOrder: row.sort_order ?? 0,
    productCount: countResult.count ?? 0,
  };
}

function mapOrderSummary(
  row: OrderRow,
  itemCount = 0,
): AdminOrderSummary {
  return {
    id: row.id,
    orderNumber: row.order_number,
    createdAt: row.created_at,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    total: toNumber(row.total),
    paymentMethod: toPaymentMethod(row.payment_method),
    paymentStatus: toPaymentStatus(row.payment_status),
    orderStatus: toOrderStatus(row.order_status),
    itemCount,
  };
}

export async function listOrders(options: {
  status: OrderFilter;
  q: string;
}): Promise<{
  orders: AdminOrderSummary[];
  counts: Record<OrderFilter, number>;
}> {
  await connection();
  const supabase = await getAdminClient();

  let query = supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, customer_phone, total, payment_method, payment_status, order_status, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (options.status !== "all") {
    query = query.eq("order_status", options.status);
  }

  if (options.q) {
    const term = options.q;
    query = query.or(
      `order_number.ilike.%${term}%,customer_name.ilike.%${term}%,customer_phone.ilike.%${term}%,customer_email.ilike.%${term}%`,
    );
  }

  const [ordersResult, countsResult] = await Promise.all([
    query,
    supabase.from("orders").select("order_status"),
  ]);

  const firstError = ordersResult.error ?? countsResult.error;
  if (firstError) {
    throw new Error(`Could not load orders: ${firstError.message}`);
  }

  const counts: Record<OrderFilter, number> = {
    all: 0,
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };
  for (const row of (countsResult.data ?? []) as {
    order_status: string | null;
  }[]) {
    counts.all += 1;
    const status = toOrderStatus(row.order_status);
    counts[status] += 1;
  }

  const orderRows = (ordersResult.data ?? []) as OrderRow[];
  const itemCounts = new Map<string, number>();
  if (orderRows.length > 0) {
    const { data: itemRows, error: itemError } = await supabase
      .from("order_items")
      .select("order_id")
      .in(
        "order_id",
        orderRows.map((row) => row.id),
      );

    if (itemError) {
      throw new Error(`Could not load order items: ${itemError.message}`);
    }

    for (const row of (itemRows ?? []) as { order_id: string }[]) {
      itemCounts.set(row.order_id, (itemCounts.get(row.order_id) ?? 0) + 1);
    }
  }

  return {
    orders: orderRows.map((row) =>
      mapOrderSummary(row, itemCounts.get(row.id) ?? 0),
    ),
    counts,
  };
}

export async function getOrderById(
  id: string,
): Promise<AdminOrderDetails | null> {
  if (!isUuid(id)) return null;
  await connection();
  const supabase = await getAdminClient();

  const [orderResult, itemsResult] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, customer_email, customer_phone, address_line1, address_line2, city, province, postal_code, country, notes, payment_method, payment_status, order_status, subtotal, discount_amount, delivery_fee, total, coupon_code, created_at, updated_at",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("order_items")
      .select(
        "id, order_id, product_id, product_name, product_slug, image_url, unit_price, quantity, selected_size, selected_color, line_total",
      )
      .eq("order_id", id)
      .order("created_at", { ascending: true }),
  ]);

  const firstError = orderResult.error ?? itemsResult.error;
  if (firstError) {
    throw new Error(`Could not load order: ${firstError.message}`);
  }

  const row = orderResult.data as OrderRow | null;
  if (!row) return null;

  const items = ((itemsResult.data ?? []) as OrderItemRow[]).map((item) => ({
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    productSlug: item.product_slug,
    imageUrl: item.image_url,
    unitPrice: toNumber(item.unit_price),
    quantity: item.quantity,
    selectedSize: item.selected_size,
    selectedColor: item.selected_color,
    lineTotal: toNumber(item.line_total),
  }));

  return {
    id: row.id,
    orderNumber: row.order_number,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    orderStatus: toOrderStatus(row.order_status),
    paymentStatus: toPaymentStatus(row.payment_status),
    paymentMethod: toPaymentMethod(row.payment_method),
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    addressLine1: row.address_line1,
    addressLine2: row.address_line2,
    city: row.city,
    province: row.province,
    postalCode: row.postal_code,
    country: row.country,
    notes: row.notes,
    subtotal: toNumber(row.subtotal),
    discountAmount: toNumber(row.discount_amount),
    deliveryFee: toNumber(row.delivery_fee),
    total: toNumber(row.total),
    couponCode: row.coupon_code,
    items,
  };
}

function mapCouponRow(row: CouponRow): AdminCoupon {
  return {
    id: row.id,
    code: row.code,
    description: row.description ?? "",
    discountType: row.discount_type === "fixed" ? "fixed" : "percentage",
    discountValue: toNumber(row.discount_value),
    minOrderAmount: toNumber(row.min_order_amount),
    maxDiscountAmount: toNullableNumber(row.max_discount_amount),
    isActive: Boolean(row.is_active),
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    usageLimit: row.usage_limit,
    usedCount: Math.max(0, Math.floor(toNumber(row.used_count))),
    createdAt: row.created_at,
  };
}

export async function listCoupons(): Promise<AdminCoupon[]> {
  await connection();
  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("coupons")
    .select(
      "id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active, starts_at, expires_at, usage_limit, used_count, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load coupons: ${error.message}`);

  return ((data ?? []) as CouponRow[]).map(mapCouponRow);
}

export async function getCouponById(id: string): Promise<AdminCoupon | null> {
  if (!isUuid(id)) return null;
  await connection();
  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("coupons")
    .select(
      "id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active, starts_at, expires_at, usage_limit, used_count, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Could not load coupon: ${error.message}`);
  if (!data) return null;

  return mapCouponRow(data as CouponRow);
}

function mapReviewRow(row: ReviewRow): AdminReview {
  const product = Array.isArray(row.products)
    ? row.products[0]
    : row.products;

  return {
    id: row.id,
    productId: row.product_id,
    productName: product?.name ?? "Deleted product",
    productSlug: product?.slug ?? "",
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    rating: row.rating,
    comment: row.comment,
    isApproved: Boolean(row.is_approved),
    createdAt: row.created_at,
    approvedAt: row.approved_at,
  };
}

export async function listReviews(filter: ReviewFilter): Promise<AdminReview[]> {
  await connection();
  const supabase = await getAdminClient();

  let query = supabase
    .from("reviews")
    .select(
      "id, product_id, customer_name, customer_email, rating, comment, is_approved, created_at, approved_at, products(name, slug)",
    )
    .order("is_approved", { ascending: true })
    .order("created_at", { ascending: false });

  if (filter === "pending") {
    query = query.eq("is_approved", false);
  } else if (filter === "approved") {
    query = query.eq("is_approved", true);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Could not load reviews: ${error.message}`);

  return ((data ?? []) as unknown as ReviewRow[]).map(mapReviewRow);
}

export async function getReviewCounts(): Promise<AdminReviewCounts> {
  await connection();
  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("is_approved");

  if (error) throw new Error(`Could not count reviews: ${error.message}`);

  const rows = (data ?? []) as { is_approved: boolean | null }[];
  const approved = rows.filter((row) => row.is_approved).length;

  return {
    all: rows.length,
    pending: rows.length - approved,
    approved,
  };
}

export async function getAdminSettings(): Promise<AdminSettings | null> {
  await connection();
  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("store_settings")
    .select("delivery_fee, free_delivery_threshold, updated_at")
    .eq("id", true)
    .maybeSingle();

  if (error) throw new Error(`Could not load store settings: ${error.message}`);
  if (!data) return null;

  const row = data as SettingsRow;
  return {
    deliveryFee: toNumber(row.delivery_fee),
    freeDeliveryThreshold: toNumber(row.free_delivery_threshold),
    updatedAt: row.updated_at,
  };
}

export async function getDashboardData(): Promise<AdminDashboardData> {
  await connection();
  const supabase = await getAdminClient();

  const [ordersResult, productsResult, reviewsResult, categoriesResult] =
    await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_number, customer_name, customer_email, customer_phone, payment_method, payment_status, order_status, total, created_at",
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("products")
        .select("id, name, slug, stock, is_active")
        .order("stock", { ascending: true }),
      supabase.from("reviews").select("is_approved"),
      supabase.from("categories").select("id", { count: "exact", head: true }),
    ]);

  const firstError =
    ordersResult.error ??
    productsResult.error ??
    reviewsResult.error ??
    categoriesResult.error;
  if (firstError) {
    throw new Error(`Could not load dashboard: ${firstError.message}`);
  }

  const orderRows = (ordersResult.data ?? []) as OrderRow[];
  const productRows = (productsResult.data ?? []) as {
    id: string;
    name: string;
    slug: string;
    stock: number | null;
    is_active: boolean | null;
  }[];
  const reviewRows = (reviewsResult.data ?? []) as {
    is_approved: boolean | null;
  }[];

  const nowKarachi = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const monthStart = new Date(
    Date.UTC(nowKarachi.getUTCFullYear(), nowKarachi.getUTCMonth(), 1) -
      5 * 60 * 60 * 1000,
  );

  const openStatuses = new Set<OrderStatus>([
    "pending",
    "confirmed",
    "processing",
    "shipped",
  ]);
  let totalRevenue = 0;
  let thisMonthOrders = 0;
  let thisMonthRevenue = 0;
  let openOrders = 0;

  for (const row of orderRows) {
    const status = toOrderStatus(row.order_status);
    const total = toNumber(row.total);
    if (status !== "cancelled") totalRevenue += total;
    if (openStatuses.has(status)) openOrders += 1;
    const created = new Date(row.created_at);
    if (!Number.isNaN(created.getTime()) && created >= monthStart) {
      thisMonthOrders += 1;
      if (status !== "cancelled") thisMonthRevenue += total;
    }
  }

  const activeProductRows = productRows.filter((row) => row.is_active);
  const lowStockRows = activeProductRows
    .filter((row) => toNumber(row.stock) <= 5)
    .sort((a, b) => toNumber(a.stock) - toNumber(b.stock));

  const pendingReviews = reviewRows.filter((row) => !row.is_approved).length;
  const recentRows = orderRows.slice(0, 5);
  const recentItemCounts = new Map<string, number>();

  if (recentRows.length > 0) {
    const { data: itemRows } = await supabase
      .from("order_items")
      .select("order_id")
      .in(
        "order_id",
        recentRows.map((row) => row.id),
      );

    for (const row of (itemRows ?? []) as { order_id: string }[]) {
      recentItemCounts.set(
        row.order_id,
        (recentItemCounts.get(row.order_id) ?? 0) + 1,
      );
    }
  }

  return {
    totalOrders: orderRows.length,
    openOrders,
    totalRevenue,
    thisMonthOrders,
    thisMonthRevenue,
    totalProducts: productRows.length,
    activeProducts: activeProductRows.length,
    lowStockCount: lowStockRows.length,
    lowStockProducts: lowStockRows.slice(0, 5).map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      stock: Math.max(0, Math.floor(toNumber(row.stock))),
      isActive: Boolean(row.is_active),
    })),
    totalCategories: categoriesResult.count ?? 0,
    pendingReviews,
    approvedReviews: reviewRows.length - pendingReviews,
    recentOrders: recentRows.map((row) =>
      mapOrderSummary(row, recentItemCounts.get(row.id) ?? 0),
    ),
  };
}
