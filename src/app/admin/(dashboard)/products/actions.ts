"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminClient } from "@/lib/admin/client";
import {
  PRODUCT_IMAGE_BUCKET,
  getProductImageStoragePath,
  isProductImageUrlForProduct,
} from "@/lib/admin/images";
import {
  validateImageAlt,
  validateProductInput,
} from "@/lib/admin/validation";
import { isUuid } from "@/lib/orders/lookup";
import type {
  AdminActionState,
  ProductFormInput,
  ProductImageInput,
} from "@/types/admin";

function errorState(
  message: string,
  fieldErrors: Record<string, string> = {},
): AdminActionState {
  return { status: "error", message, fieldErrors };
}

function successState(message: string): AdminActionState {
  return { status: "success", message, fieldErrors: {} };
}

function revalidateProductPaths(productId?: string) {
  updateTag("catalog");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  if (productId) revalidatePath(`/admin/products/${productId}`);
}

async function removeStorageObjects(
  supabase: Awaited<ReturnType<typeof getAdminClient>>,
  urls: string[],
  productId: string,
) {
  const paths = urls
    .map((url) => getProductImageStoragePath(url))
    .filter((path): path is string => Boolean(path))
    .filter((path) => path.startsWith(`${productId}/`));

  if (paths.length === 0) return;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .remove(paths);

  if (error) {
    console.error("[admin/products] Could not remove storage images:", error.message);
  }
}

export async function createProductAction(
  input: ProductFormInput,
): Promise<AdminActionState> {
  const supabase = await getAdminClient();
  const { values, errors } = validateProductInput(input);

  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  let productId: string | null = null;

  try {
    const { data, error } = await supabase
      .from("products")
      .insert({
        name: values.name,
        slug: values.slug,
        category_id: values.categoryId,
        short_description: values.shortDescription,
        description: values.description,
        price: values.price,
        compare_at_price: values.compareAtPrice,
        stock: values.stock,
        sizes: values.sizes,
        colors: values.colors,
        is_featured: values.isFeatured,
        is_new: values.isNew,
        is_best_seller: values.isBestSeller,
        is_active: values.isActive,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[admin/products] Create failed:", error.code, error.message);
      if (error.code === "23505") {
        return errorState("That slug is already used by another product.", {
          slug: "This slug is already in use. Try a different one.",
        });
      }
      if (error.code === "23503") {
        return errorState("The selected category no longer exists.", {
          categoryId: "Please choose another category.",
        });
      }
      return errorState("Could not create the product. Please try again.");
    }

    productId = (data as { id: string }).id;
  } catch (error) {
    console.error("[admin/products] Create unexpected error:", error);
    return errorState("Could not create the product. Please try again.");
  }

  updateTag("catalog");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  redirect(`/admin/products/${productId}?created=1`);
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput,
): Promise<AdminActionState> {
  if (!isUuid(productId)) {
    return errorState("Product not found.");
  }

  const supabase = await getAdminClient();
  const { values, errors } = validateProductInput(input);

  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .update({
        name: values.name,
        slug: values.slug,
        category_id: values.categoryId,
        short_description: values.shortDescription,
        description: values.description,
        price: values.price,
        compare_at_price: values.compareAtPrice,
        stock: values.stock,
        sizes: values.sizes,
        colors: values.colors,
        is_featured: values.isFeatured,
        is_new: values.isNew,
        is_best_seller: values.isBestSeller,
        is_active: values.isActive,
      })
      .eq("id", productId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[admin/products] Update failed:", error.code, error.message);
      if (error.code === "23505") {
        return errorState("That slug is already used by another product.", {
          slug: "This slug is already in use. Try a different one.",
        });
      }
      if (error.code === "23503") {
        return errorState("The selected category no longer exists.", {
          categoryId: "Please choose another category.",
        });
      }
      return errorState(
        "Could not save the product. Check your admin permissions and try again.",
      );
    }

    if (!data) {
      return errorState(
        "Product not found or your account cannot edit products.",
      );
    }
  } catch (error) {
    console.error("[admin/products] Update unexpected error:", error);
    return errorState("Could not save the product. Please try again.");
  }

  revalidateProductPaths(productId);
  return successState("Product saved.");
}

export async function deleteProductAction(productId: string): Promise<never> {
  if (!isUuid(productId)) {
    redirect("/admin/products");
  }

  const supabase = await getAdminClient();

  const { data: imageRows, error: imageError } = await supabase
    .from("product_images")
    .select("url")
    .eq("product_id", productId);

  if (imageError) {
    console.error("[admin/products] Image lookup failed:", imageError.message);
  }

  const imageUrls = ((imageRows ?? []) as { url: string }[])
    .map((row) => row.url)
    .filter(Boolean);

  const { data: deleted, error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[admin/products] Delete failed:", error.code, error.message);
    throw new Error("Could not delete the product.");
  }

  if (deleted) {
    await removeStorageObjects(supabase, imageUrls, productId);
  }

  updateTag("catalog");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  redirect("/admin/products?deleted=1");
}

export async function addProductImageAction(
  input: ProductImageInput,
): Promise<AdminActionState> {
  const productId = typeof input?.productId === "string" ? input.productId : "";
  const url = typeof input?.url === "string" ? input.url.trim() : "";

  if (!isUuid(productId)) {
    return errorState("Product not found.");
  }

  if (url.length > 1000 || !isProductImageUrlForProduct(url, productId)) {
    return errorState(
      "The image must be uploaded to this product's storage folder.",
    );
  }

  const altCheck = validateImageAlt(input?.alt);
  if (altCheck.error) {
    return errorState(altCheck.error, { alt: altCheck.error });
  }

  const supabase = await getAdminClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    console.error("[admin/products] Image product lookup failed:", productError.message);
    return errorState("Could not verify the product. Please try again.");
  }
  if (!product) {
    return errorState("Product not found.");
  }

  const { data: lastImage, error: orderError } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    console.error("[admin/products] Image order lookup failed:", orderError.message);
    return errorState("Could not save the image. Please try again.");
  }

  const nextOrder =
    (typeof lastImage?.sort_order === "number" ? lastImage.sort_order : -1) + 1;

  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    url,
    alt: altCheck.value,
    sort_order: nextOrder,
  });

  if (error) {
    console.error("[admin/products] Image insert failed:", error.code, error.message);
    return errorState("Could not save the image. Please try again.");
  }

  revalidateProductPaths(productId);
  return successState("Image added.");
}

export async function updateProductImageAltAction(
  imageId: string,
  productId: string,
  alt: string,
): Promise<AdminActionState> {
  if (!isUuid(imageId) || !isUuid(productId)) {
    return errorState("Image not found.");
  }

  const altCheck = validateImageAlt(alt);
  if (altCheck.error) {
    return errorState(altCheck.error, { alt: altCheck.error });
  }

  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("product_images")
    .update({ alt: altCheck.value })
    .eq("id", imageId)
    .eq("product_id", productId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[admin/products] Alt update failed:", error.code, error.message);
    return errorState("Could not save the alt text. Please try again.");
  }
  if (!data) {
    return errorState("Image not found or your account cannot edit it.");
  }

  revalidateProductPaths(productId);
  return successState("Alt text saved.");
}

export async function deleteProductImageAction(
  imageId: string,
  productId: string,
): Promise<AdminActionState> {
  if (!isUuid(imageId) || !isUuid(productId)) {
    return errorState("Image not found.");
  }

  const supabase = await getAdminClient();
  const { data: image, error: lookupError } = await supabase
    .from("product_images")
    .select("id, url")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();

  if (lookupError) {
    console.error("[admin/products] Image lookup failed:", lookupError.message);
    return errorState("Could not remove the image. Please try again.");
  }
  if (!image) {
    return errorState("Image not found or your account cannot delete it.");
  }

  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId);

  if (error) {
    console.error("[admin/products] Image delete failed:", error.code, error.message);
    return errorState("Could not remove the image. Please try again.");
  }

  await removeStorageObjects(
    supabase,
    [(image as { url: string }).url],
    productId,
  );

  revalidateProductPaths(productId);
  return successState("Image removed.");
}

export async function moveProductImageAction(
  imageId: string,
  productId: string,
  direction: "up" | "down",
): Promise<AdminActionState> {
  if (!isUuid(imageId) || !isUuid(productId)) {
    return errorState("Image not found.");
  }

  if (direction !== "up" && direction !== "down") {
    return errorState("Invalid move direction.");
  }

  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("product_images")
    .select("id, sort_order, created_at")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[admin/products] Image reorder lookup failed:", error.message);
    return errorState("Could not reorder images. Please try again.");
  }

  const rows = (data ?? []) as {
    id: string;
    sort_order: number | null;
    created_at: string;
  }[];

  const index = rows.findIndex((row) => row.id === imageId);
  if (index === -1) {
    return errorState("Image not found.");
  }

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= rows.length) {
    return successState(
      direction === "up" ? "Already the first image." : "Already the last image.",
    );
  }

  const reordered = [...rows];
  [reordered[index], reordered[targetIndex]] = [
    reordered[targetIndex],
    reordered[index],
  ];

  const updates = await Promise.all(
    reordered.map((row, position) =>
      supabase
        .from("product_images")
        .update({ sort_order: position })
        .eq("id", row.id)
        .eq("product_id", productId),
    ),
  );

  const updateError = updates.find((result) => result.error)?.error;
  if (updateError) {
    console.error(
      "[admin/products] Image reorder failed:",
      updateError.code,
      updateError.message,
    );
    return errorState("Could not reorder images. Please try again.");
  }

  revalidateProductPaths(productId);
  return successState("Image order updated.");
}
