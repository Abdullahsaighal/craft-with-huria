import type { ProductColor } from "@/types/catalog";
import type { PaymentMethod } from "@/lib/checkout/validation";
import type {
  OrderDetails,
  OrderStatus,
  PaymentStatus,
} from "@/types/orders";

export type AdminDiscountType = "percentage" | "fixed";
export type ReviewFilter = "all" | "pending" | "approved";
export type OrderFilter = "all" | OrderStatus;

export interface AdminProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string;
  sortOrder: number;
  createdAt: string;
}

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  categoryId: string | null;
  categoryName: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sizes: string[];
  colors: ProductColor[];
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  images: AdminProductImage[];
}

export interface AdminProductListItem {
  id: string;
  name: string;
  slug: string;
  categoryId: string | null;
  categoryName: string;
  price: number;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  imageUrl: string | null;
  imageAlt: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  productCount?: number;
}

export interface AdminOrderSummary {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  itemCount: number;
}

export interface AdminOrderDetails extends OrderDetails {
  id: string;
  updatedAt: string;
}

export interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountType: AdminDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  createdAt: string;
}

export interface AdminReview {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  customerName: string;
  customerEmail: string | null;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  approvedAt: string | null;
}

export interface AdminReviewCounts {
  all: number;
  pending: number;
  approved: number;
}

export interface AdminSettings {
  deliveryFee: number;
  freeDeliveryThreshold: number;
  updatedAt: string | null;
}

export interface AdminLowStockProduct {
  id: string;
  name: string;
  slug: string;
  stock: number;
  isActive: boolean;
}

export interface AdminDashboardData {
  totalOrders: number;
  openOrders: number;
  totalRevenue: number;
  thisMonthOrders: number;
  thisMonthRevenue: number;
  totalProducts: number;
  activeProducts: number;
  lowStockCount: number;
  lowStockProducts: AdminLowStockProduct[];
  totalCategories: number;
  pendingReviews: number;
  approvedReviews: number;
  recentOrders: AdminOrderSummary[];
}

export interface ProductFormInput {
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  sizes: string;
  colors: string;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  isActive: boolean;
}

export interface ProductWriteValues {
  name: string;
  slug: string;
  categoryId: string | null;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sizes: string[];
  colors: ProductColor[];
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  isActive: boolean;
}

export interface CategoryFormInput {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: string;
}

export interface CategoryWriteValues {
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
}

export interface CouponFormInput {
  code: string;
  description: string;
  discountType: AdminDiscountType;
  discountValue: string;
  minOrderAmount: string;
  maxDiscountAmount: string;
  usageLimit: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface CouponWriteValues {
  code: string;
  description: string;
  discountType: AdminDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  usageLimit: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
}

export interface SettingsFormInput {
  deliveryFee: string;
  freeDeliveryThreshold: string;
}

export interface SettingsWriteValues {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

export interface OrderUpdateInput {
  orderStatus: string;
  paymentStatus: string;
}

export interface AdminActionState {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
}

export interface ProductImageInput {
  productId: string;
  url: string;
  alt: string;
}
