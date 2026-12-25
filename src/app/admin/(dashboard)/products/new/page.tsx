import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { ProductForm } from "@/components/admin/product-form";
import { listCategories } from "@/lib/admin/data";
import { defaultProductFormValues } from "@/lib/admin/validation";

export const metadata: Metadata = {
  title: "Add product",
};

export default function NewProductPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <NewProductContent />
    </Suspense>
  );
}

async function NewProductContent() {
  const categories = await listCategories();
  const initialValues = defaultProductFormValues();

  return (
    <div>
      <AdminPageHeading
        title="Add product"
        description="Create a new product. After saving you can upload photos, and you can edit everything else at any time."
        backHref="/admin/products"
        backLabel="Back to products"
      />

      <div className="mt-8">
        <ProductForm
          mode="create"
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
          initialValues={initialValues}
        />
      </div>
    </div>
  );
}
