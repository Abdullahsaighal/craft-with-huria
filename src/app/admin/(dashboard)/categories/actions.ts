"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminClient } from "@/lib/admin/client";
import { validateCategoryInput } from "@/lib/admin/validation";
import { isUuid } from "@/lib/orders/lookup";
import type { AdminActionState, CategoryFormInput } from "@/types/admin";

function errorState(
  message: string,
  fieldErrors: Record<string, string> = {},
): AdminActionState {
  return { status: "error", message, fieldErrors };
}

function successState(message: string): AdminActionState {
  return { status: "success", message, fieldErrors: {} };
}

function revalidateCategoryPaths(categoryId?: string) {
  updateTag("catalog");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  if (categoryId) revalidatePath(`/admin/categories/${categoryId}`);
}

export async function createCategoryAction(
  input: CategoryFormInput,
): Promise<AdminActionState> {
  const supabase = await getAdminClient();
  const { values, errors } = validateCategoryInput(input);

  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  let categoryId: string | null = null;

  try {
    const { data, error } = await supabase
      .from("categories")
      .insert({
        name: values.name,
        slug: values.slug,
        description: values.description,
        image_url: values.imageUrl,
        sort_order: values.sortOrder,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[admin/categories] Create failed:", error.code, error.message);
      if (error.code === "23505") {
        return errorState("That slug is already used by another category.", {
          slug: "This slug is already in use. Try a different one.",
        });
      }
      return errorState("Could not create the category. Please try again.");
    }

    categoryId = (data as { id: string }).id;
  } catch (error) {
    console.error("[admin/categories] Create unexpected error:", error);
    return errorState("Could not create the category. Please try again.");
  }

  updateTag("catalog");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  redirect(`/admin/categories/${categoryId}?created=1`);
}

export async function updateCategoryAction(
  categoryId: string,
  input: CategoryFormInput,
): Promise<AdminActionState> {
  if (!isUuid(categoryId)) {
    return errorState("Category not found.");
  }

  const supabase = await getAdminClient();
  const { values, errors } = validateCategoryInput(input);

  if (!values) {
    return errorState("Please fix the highlighted fields and try again.", errors);
  }

  try {
    const { data, error } = await supabase
      .from("categories")
      .update({
        name: values.name,
        slug: values.slug,
        description: values.description,
        image_url: values.imageUrl,
        sort_order: values.sortOrder,
      })
      .eq("id", categoryId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[admin/categories] Update failed:", error.code, error.message);
      if (error.code === "23505") {
        return errorState("That slug is already used by another category.", {
          slug: "This slug is already in use. Try a different one.",
        });
      }
      return errorState(
        "Could not save the category. Check your admin permissions and try again.",
      );
    }

    if (!data) {
      return errorState(
        "Category not found or your account cannot edit categories.",
      );
    }
  } catch (error) {
    console.error("[admin/categories] Update unexpected error:", error);
    return errorState("Could not save the category. Please try again.");
  }

  revalidateCategoryPaths(categoryId);
  return successState("Category saved.");
}

export async function deleteCategoryAction(categoryId: string): Promise<never> {
  if (!isUuid(categoryId)) {
    redirect("/admin/categories");
  }

  const supabase = await getAdminClient();
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);

  if (error) {
    console.error("[admin/categories] Delete failed:", error.code, error.message);
    throw new Error("Could not delete the category.");
  }

  updateTag("catalog");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  redirect("/admin/categories?deleted=1");
}
