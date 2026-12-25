const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

const mimeExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export const PRODUCT_IMAGE_BUCKET = "product-images";
export const PRODUCT_IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(",");
export const PRODUCT_IMAGE_MAX_BYTES = MAX_IMAGE_BYTES;

export { ALLOWED_IMAGE_TYPES };

export function validateImageFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return "Use a JPG, PNG, WebP or AVIF image.";
  }

  if (file.size <= 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }

  return null;
}

export function extensionForImageType(type: string): string | null {
  return mimeExtensions[type] ?? null;
}

export function buildProductImagePath(
  productId: string,
  mimeType: string,
  uniquePart: string,
): string | null {
  const extension = extensionForImageType(mimeType);
  if (!extension) return null;
  const cleanUnique = uniquePart.replace(/[^a-zA-Z0-9-]/g, "");
  if (!cleanUnique) return null;
  return `${productId}/${cleanUnique}.${extension}`;
}

export function getProductImageStoragePath(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;

  const marker = `/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/`;
  const index = parsed.pathname.indexOf(marker);
  if (index === -1) return null;

  const rawPath = parsed.pathname.slice(index + marker.length);
  if (!rawPath) return null;

  let path: string;
  try {
    path = decodeURIComponent(rawPath);
  } catch {
    return null;
  }

  if (!path || path.includes("..") || path.startsWith("/") || path.includes("\\")) {
    return null;
  }

  return path;
}

export function isProductImageUrlForProduct(
  url: string,
  productId: string,
): boolean {
  const path = getProductImageStoragePath(url);
  if (!path) return false;
  return path.startsWith(`${productId}/`);
}
