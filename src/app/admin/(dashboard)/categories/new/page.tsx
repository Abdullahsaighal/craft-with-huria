import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/category-form";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { defaultCategoryFormValues } from "@/lib/admin/validation";

export const metadata: Metadata = {
  title: "Add category",
};

export default function NewCategoryPage() {
  return (
    <div>
      <AdminPageHeading
        title="Add category"
        description="Create a category to group products in the shop navigation and homepage."
        backHref="/admin/categories"
        backLabel="Back to categories"
      />

      <div className="mt-8">
        <CategoryForm mode="create" initialValues={defaultCategoryFormValues()} />
      </div>
    </div>
  );
}
