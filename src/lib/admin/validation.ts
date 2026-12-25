import { slugify } from "@/lib/format";
import { isUuid } from "@/lib/orders/lookup";
import type { ProductColor } from "@/types/catalog";
import {
  orderStatuses,
  paymentStatuses,
  type OrderStatus,
  type PaymentStatus,
} from "@/types/orders";
import type {
  AdminCoupon,
  AdminProduct,
  AdminSettings,
  CategoryFormInput,
  CategoryWriteValues,
  CouponFormInput,
  CouponWriteValues,
  OrderFilter,
  OrderUpdateInput,
  ProductFormInput,
  ProductWriteValues,
  ReviewFilter,
  SettingsFormInput,
  SettingsWriteValues,
} from "@/types/admin";

const MAX_MONEY = 9_999_999_999.99;
const MAX_STOCK = 1_000_000;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const COUPON_CODE_PATTERN = /^[A-Z0-9-]{3,40}$/;
const DATETIME_LOCAL_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const KARACHI_OFFSET_MINUTES = 5 * 60;

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readBool(value: unknown): boolean {
  return value === true;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function parseMoney(value: unknown): number | null {
  const raw =
    typeof value === "number"
      ? String(value)
      : typeof value === "string"
        ? value.trim().replace(/rs\.?/i, "").replace(/[,\s]/g, "")
        : "";

  if (!raw || !/^\d+(?:\.\d{1,2})?$/.test(raw)) return null;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > MAX_MONEY) return null;

  return roundMoney(parsed);
}

export function parseInteger(
  value: unknown,
  options: { min: number; max: number },
): number | null {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw || !/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < options.min || parsed > options.max) {
    return null;
  }
  return parsed;
}

export function defaultProductFormValues(): ProductFormInput {
  return {
    name: "",
    slug: "",
    categoryId: "",
    shortDescription: "",
    description: "",
    price: "",
    compareAtPrice: "",
    stock: "0",
    sizes: "",
    colors: "",
    isFeatured: false,
    isNew: false,
    isBestSeller: false,
    isActive: true,
  };
}

export function productToFormInput(product: AdminProduct): ProductFormInput {
  return {
    name: product.name,
    slug: product.slug,
    categoryId: product.categoryId ?? "",
    shortDescription: product.shortDescription,
    description: product.description,
    price: String(product.price),
    compareAtPrice:
      product.compareAtPrice === null ? "" : String(product.compareAtPrice),
    stock: String(product.stock),
    sizes: product.sizes.join(", "),
    colors: product.colors.map((color) => `${color.name}:${color.hex}`).join("\n"),
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    isActive: product.isActive,
  };
}

export function validateProductInput(input: ProductFormInput): {
  values: ProductWriteValues | null;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const name = readText(input?.name);
  const slugInput = readText(input?.slug).toLowerCase();
  const categoryIdInput = readText(input?.categoryId);
  const shortDescription = readText(input?.shortDescription);
  const description = readText(input?.description);

  if (name.length < 2) {
    errors.name = "Product name must be at least 2 characters.";
  } else if (name.length > 120) {
    errors.name = "Product name must be 120 characters or fewer.";
  }

  const slug = slugInput || slugify(name);
  if (!slug) {
    errors.slug = "Enter a slug manually (for example baby-girl-gift-hamper).";
  } else if (slug.length > 80) {
    errors.slug = "Slug must be 80 characters or fewer.";
  } else if (!SLUG_PATTERN.test(slug)) {
    errors.slug =
      "Use lowercase letters, numbers and hyphens only (for example baby-girl-gift-hamper).";
  }

  let categoryId: string | null = null;
  if (categoryIdInput) {
    if (!isUuid(categoryIdInput)) {
      errors.categoryId = "Please choose a valid category.";
    } else {
      categoryId = categoryIdInput;
    }
  }

  if (shortDescription.length > 200) {
    errors.shortDescription =
      "Short description must be 200 characters or fewer.";
  }

  if (description.length > 5000) {
    errors.description = "Description must be 5000 characters or fewer.";
  }

  let price: number | null = null;
  if (readText(input?.price) === "") {
    errors.price = "Please enter a price.";
  } else {
    price = parseMoney(input?.price);
    if (price === null) {
      errors.price = "Enter a valid price (numbers only, up to 2 decimals).";
    }
  }

  let compareAtPrice: number | null = null;
  if (readText(input?.compareAtPrice) !== "") {
    compareAtPrice = parseMoney(input?.compareAtPrice);
    if (compareAtPrice === null) {
      errors.compareAtPrice =
        "Enter a valid compare-at price (numbers only, up to 2 decimals).";
    } else if (compareAtPrice <= 0) {
      errors.compareAtPrice = "Compare-at price must be greater than 0.";
    } else if (price !== null && compareAtPrice <= price) {
      errors.compareAtPrice =
        "Compare-at price must be higher than the regular price.";
    }
  }

  let stock: number | null = null;
  if (readText(input?.stock) === "") {
    errors.stock = "Please enter the stock quantity.";
  } else {
    stock = parseInteger(input?.stock, { min: 0, max: MAX_STOCK });
    if (stock === null) {
      errors.stock = `Enter a whole number between 0 and ${MAX_STOCK}.`;
    }
  }

  const sizes: string[] = [];
  const sizeLines = readText(input?.sizes)
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const sizeSeen = new Set<string>();
  const sizesValid = sizeLines.every((entry) => {
    if (entry.length > 40) {
      errors.sizes = "Each size must be 40 characters or fewer.";
      return false;
    }
    const key = entry.toLowerCase();
    if (sizeSeen.has(key)) return true;
    sizeSeen.add(key);
    sizes.push(entry);
    return true;
  });
  if (!sizesValid) {
    // error already set
  } else if (sizes.length > 20) {
    errors.sizes = "Add up to 20 sizes.";
  }

  const colors: ProductColor[] = [];
  const colorLines = readText(input?.colors)
    .split(/\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const colorNames = new Set<string>();
  for (const line of colorLines) {
    const match = line.match(/^(.+?)\s*[:=]\s*(#[0-9a-fA-F]{3,6})$/);
    if (!match) {
      errors.colors =
        'Use "Name:#HEX" format, one per line (for example Forest Green:#1F5A50).';
      break;
    }
    const colorName = match[1].trim();
    const hex = match[2].trim().toUpperCase();
    if (!colorName || colorName.length > 40) {
      errors.colors = "Colour names must be between 1 and 40 characters.";
      break;
    }
    if (!HEX_PATTERN.test(hex)) {
      errors.colors = `"${hex}" is not a valid hex colour. Use #RGB or #RRGGBB.`;
      break;
    }
    const key = colorName.toLowerCase();
    if (colorNames.has(key)) {
      errors.colors = `Duplicate colour name: ${colorName}.`;
      break;
    }
    colorNames.add(key);
    colors.push({ name: colorName, hex });
  }
  if (!errors.colors && colors.length > 20) {
    errors.colors = "Add up to 20 colours.";
  }

  if (Object.keys(errors).length > 0) {
    return { values: null, errors };
  }

  return {
    values: {
      name,
      slug,
      categoryId,
      shortDescription,
      description,
      price: price as number,
      compareAtPrice,
      stock: stock as number,
      sizes,
      colors,
      isFeatured: readBool(input?.isFeatured),
      isNew: readBool(input?.isNew),
      isBestSeller: readBool(input?.isBestSeller),
      isActive: readBool(input?.isActive),
    },
    errors,
  };
}

export function defaultCategoryFormValues(): CategoryFormInput {
  return {
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    sortOrder: "0",
  };
}

export function categoryToFormInput(category: {
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
}): CategoryFormInput {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl ?? "",
    sortOrder: String(category.sortOrder),
  };
}

export function validateCategoryInput(input: CategoryFormInput): {
  values: CategoryWriteValues | null;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const name = readText(input?.name);
  const slugInput = readText(input?.slug).toLowerCase();
  const description = readText(input?.description);
  const imageUrlInput = readText(input?.imageUrl);

  if (name.length < 2) {
    errors.name = "Category name must be at least 2 characters.";
  } else if (name.length > 80) {
    errors.name = "Category name must be 80 characters or fewer.";
  }

  const slug = slugInput || slugify(name);
  if (!slug) {
    errors.slug = "Enter a slug manually (for example chocolate-bouquets).";
  } else if (slug.length > 80) {
    errors.slug = "Slug must be 80 characters or fewer.";
  } else if (!SLUG_PATTERN.test(slug)) {
    errors.slug =
      "Use lowercase letters, numbers and hyphens only (for example chocolate-bouquets).";
  }

  if (description.length > 500) {
    errors.description = "Description must be 500 characters or fewer.";
  }

  let imageUrl: string | null = null;
  if (imageUrlInput) {
    if (imageUrlInput.length > 1000) {
      errors.imageUrl = "Image URL must be 1000 characters or fewer.";
    } else {
      try {
        const parsed = new URL(imageUrlInput);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          errors.imageUrl = "Image URL must start with https:// or http://.";
        } else {
          imageUrl = parsed.toString();
        }
      } catch {
        errors.imageUrl = "Enter a valid image URL (starting with https://).";
      }
    }
  }

  let sortOrder: number | null = null;
  if (readText(input?.sortOrder) === "") {
    sortOrder = 0;
  } else {
    sortOrder = parseInteger(input?.sortOrder, { min: 0, max: 9999 });
    if (sortOrder === null) {
      errors.sortOrder = "Sort order must be a whole number between 0 and 9999.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { values: null, errors };
  }

  return {
    values: {
      name,
      slug,
      description,
      imageUrl,
      sortOrder: sortOrder as number,
    },
    errors,
  };
}

export function parseKarachiDateTime(value: unknown): {
  iso: string | null;
  error: boolean;
} {
  if (typeof value !== "string") return { iso: null, error: false };
  const raw = value.trim();
  if (!raw) return { iso: null, error: false };
  if (!DATETIME_LOCAL_PATTERN.test(raw)) return { iso: null, error: true };

  const date = new Date(`${raw}:00+05:00`);
  if (Number.isNaN(date.getTime())) return { iso: null, error: true };

  return { iso: date.toISOString(), error: false };
}

export function toKarachiDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const karachi = new Date(
    date.getTime() + KARACHI_OFFSET_MINUTES * 60 * 1000,
  );
  const pad = (part: number) => String(part).padStart(2, "0");

  return `${karachi.getUTCFullYear()}-${pad(karachi.getUTCMonth() + 1)}-${pad(
    karachi.getUTCDate(),
  )}T${pad(karachi.getUTCHours())}:${pad(karachi.getUTCMinutes())}`;
}

export function defaultCouponFormValues(): CouponFormInput {
  return {
    code: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    minOrderAmount: "",
    maxDiscountAmount: "",
    usageLimit: "",
    startsAt: "",
    expiresAt: "",
    isActive: true,
  };
}

export function couponToFormInput(coupon: AdminCoupon): CouponFormInput {
  return {
    code: coupon.code,
    description: coupon.description,
    discountType: coupon.discountType,
    discountValue: String(coupon.discountValue),
    minOrderAmount: coupon.minOrderAmount > 0 ? String(coupon.minOrderAmount) : "",
    maxDiscountAmount:
      coupon.maxDiscountAmount === null ? "" : String(coupon.maxDiscountAmount),
    usageLimit: coupon.usageLimit === null ? "" : String(coupon.usageLimit),
    startsAt: toKarachiDateTimeInput(coupon.startsAt),
    expiresAt: toKarachiDateTimeInput(coupon.expiresAt),
    isActive: coupon.isActive,
  };
}

export function validateCouponInput(input: CouponFormInput): {
  values: CouponWriteValues | null;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const code = readText(input?.code).toUpperCase();
  const description = readText(input?.description);
  const discountType =
    input?.discountType === "fixed" ? "fixed" : "percentage";

  if (!COUPON_CODE_PATTERN.test(code)) {
    errors.code =
      "Use 3–40 characters: uppercase letters, numbers and hyphens only.";
  }

  if (description.length > 200) {
    errors.description = "Description must be 200 characters or fewer.";
  }

  let discountValue: number | null = null;
  if (readText(input?.discountValue) === "") {
    errors.discountValue = "Please enter a discount value.";
  } else {
    discountValue = parseMoney(input?.discountValue);
    if (discountValue === null || discountValue <= 0) {
      errors.discountValue = "Enter a valid discount value greater than 0.";
    } else if (discountType === "percentage" && discountValue > 100) {
      errors.discountValue = "Percentage discount cannot be more than 100%.";
    }
  }

  let minOrderAmount = 0;
  if (readText(input?.minOrderAmount) !== "") {
    const parsedMin = parseMoney(input?.minOrderAmount);
    if (parsedMin === null) {
      errors.minOrderAmount =
        "Enter a valid minimum order amount (up to 2 decimals).";
    } else {
      minOrderAmount = parsedMin;
    }
  }

  let maxDiscountAmount: number | null = null;
  if (discountType === "percentage" && readText(input?.maxDiscountAmount) !== "") {
    const parsedMax = parseMoney(input?.maxDiscountAmount);
    if (parsedMax === null || parsedMax <= 0) {
      errors.maxDiscountAmount =
        "Enter a valid maximum discount greater than 0, or leave it blank.";
    } else {
      maxDiscountAmount = parsedMax;
    }
  }

  let usageLimit: number | null = null;
  if (readText(input?.usageLimit) !== "") {
    usageLimit = parseInteger(input?.usageLimit, {
      min: 1,
      max: 1_000_000,
    });
    if (usageLimit === null) {
      errors.usageLimit = "Usage limit must be a whole number of 1 or more.";
    }
  }

  const startsAtParsed = parseKarachiDateTime(input?.startsAt);
  if (startsAtParsed.error) {
    errors.startsAt = "Enter a valid start date and time.";
  }

  const expiresAtParsed = parseKarachiDateTime(input?.expiresAt);
  if (expiresAtParsed.error) {
    errors.expiresAt = "Enter a valid end date and time.";
  } else if (
    !startsAtParsed.error &&
    startsAtParsed.iso &&
    expiresAtParsed.iso &&
    new Date(expiresAtParsed.iso).getTime() <=
      new Date(startsAtParsed.iso).getTime()
  ) {
    errors.expiresAt = "End date must be after the start date.";
  }

  if (Object.keys(errors).length > 0) {
    return { values: null, errors };
  }

  return {
    values: {
      code,
      description,
      discountType,
      discountValue: discountValue as number,
      minOrderAmount,
      maxDiscountAmount,
      usageLimit,
      startsAt: startsAtParsed.iso,
      expiresAt: expiresAtParsed.iso,
      isActive: readBool(input?.isActive),
    },
    errors,
  };
}

export function settingsToFormInput(settings: AdminSettings): SettingsFormInput {
  return {
    deliveryFee: String(settings.deliveryFee),
    freeDeliveryThreshold: String(settings.freeDeliveryThreshold),
  };
}

export function validateSettingsInput(input: SettingsFormInput): {
  values: SettingsWriteValues | null;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  let deliveryFee: number | null = null;
  if (readText(input?.deliveryFee) === "") {
    errors.deliveryFee = "Please enter the delivery fee.";
  } else {
    deliveryFee = parseMoney(input?.deliveryFee);
    if (deliveryFee === null) {
      errors.deliveryFee =
        "Enter a valid delivery fee (0 or more, up to 2 decimals).";
    }
  }

  let freeDeliveryThreshold: number | null = null;
  if (readText(input?.freeDeliveryThreshold) === "") {
    errors.freeDeliveryThreshold = "Please enter the free-delivery threshold.";
  } else {
    freeDeliveryThreshold = parseMoney(input?.freeDeliveryThreshold);
    if (freeDeliveryThreshold === null) {
      errors.freeDeliveryThreshold =
        "Enter a valid threshold (0 or more, up to 2 decimals).";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { values: null, errors };
  }

  return {
    values: {
      deliveryFee: deliveryFee as number,
      freeDeliveryThreshold: freeDeliveryThreshold as number,
    },
    errors,
  };
}

export function validateOrderUpdate(input: OrderUpdateInput): {
  values: { orderStatus: OrderStatus; paymentStatus: PaymentStatus } | null;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const orderStatus = readText(input?.orderStatus) as OrderStatus;
  const paymentStatus = readText(input?.paymentStatus) as PaymentStatus;

  if (!orderStatuses.includes(orderStatus)) {
    errors.orderStatus = "Please choose a valid order status.";
  }

  if (!paymentStatuses.includes(paymentStatus)) {
    errors.paymentStatus = "Please choose a valid payment status.";
  }

  if (Object.keys(errors).length > 0) return { values: null, errors };

  return { values: { orderStatus, paymentStatus }, errors };
}

export function parseReviewFilter(value: unknown): ReviewFilter {
  return value === "pending" || value === "approved" ? value : "all";
}

export function parseOrderFilter(value: unknown): OrderFilter {
  return typeof value === "string" &&
    (orderStatuses as readonly string[]).includes(value)
    ? (value as OrderStatus)
    : "all";
}

export function sanitizeSearchQuery(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[,()%_\\*]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function validateImageAlt(value: unknown): {
  value: string;
  error: string | null;
} {
  const alt = readText(value);
  if (alt.length > 120) {
    return { value: alt, error: "Alt text must be 120 characters or fewer." };
  }
  return { value: alt, error: null };
}
