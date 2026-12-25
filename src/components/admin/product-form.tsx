"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { slugify } from "@/lib/format";
import { isNextRedirectError } from "@/lib/admin/redirect";
import {
  createProductAction,
  updateProductAction,
} from "@/app/admin/(dashboard)/products/actions";
import type {
  AdminActionState,
  ProductFormInput,
} from "@/types/admin";
import {
  adminCardClass,
  adminHelpClass,
  adminInputClass,
  adminLabelClass,
  adminPrimaryButton,
  adminSecondaryButton,
  adminSelectClass,
  adminTextareaClass,
} from "./form-styles";
import { FieldError, FormAlert } from "./form-feedback";

const MAX_COLORS_PREVIEW = 20;

function previewColors(raw: string) {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_COLORS_PREVIEW)
    .flatMap((line) => {
      const match = line.match(/^(.+?)\s*[:=]\s*(#[0-9a-fA-F]{3,6})$/);
      if (!match) return [];
      return [{ name: match[1].trim(), hex: match[2] }];
    });
}

const toggleOptions = [
  {
    key: "isActive",
    title: "Active (visible in store)",
    description: "Inactive products are hidden from the shop and product pages.",
  },
  {
    key: "isFeatured",
    title: "Featured",
    description: "Shows in the Featured section on the homepage.",
  },
  {
    key: "isNew",
    title: "New arrival",
    description: "Shows a New badge and appears in New Arrivals.",
  },
  {
    key: "isBestSeller",
    title: "Best seller",
    description: "Shows a Best Seller badge and appears in Best Sellers.",
  },
] as const;

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  categories: { id: string; name: string }[];
  initialValues: ProductFormInput;
}

export function ProductForm({
  mode,
  productId,
  categories,
  initialValues,
}: ProductFormProps) {
  const [values, setValues] = useState<ProductFormInput>(initialValues);
  const [state, setState] = useState<AdminActionState>({
    status: "idle",
    message: "",
    fieldErrors: {},
  });
  const [pending, setPending] = useState(false);

  const errors = state.fieldErrors;

  function update<K extends keyof ProductFormInput>(
    key: K,
    value: ProductFormInput[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setState((previous) => {
      if (!previous.fieldErrors[key as string]) {
        return previous.status === "success"
          ? { ...previous, status: "idle", message: "" }
          : previous;
      }
      const nextErrors = { ...previous.fieldErrors };
      delete nextErrors[key as string];
      return { ...previous, fieldErrors: nextErrors };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setState({ status: "idle", message: "", fieldErrors: {} });

    try {
      const result =
        mode === "create"
          ? await createProductAction(values)
          : await updateProductAction(productId ?? "", values);

      if (result) setState(result);
    } catch (error) {
      if (!isNextRedirectError(error)) {
        setState({
          status: "error",
          message: "Something went wrong. Please try again.",
          fieldErrors: {},
        });
      }
    } finally {
      setPending(false);
    }
  }

  const slugPreview = slugify(values.name);
  const colorPreview = previewColors(values.colors);
  const priceNumber = Number(values.price);
  const compareNumber = Number(values.compareAtPrice);
  const discountPreview =
    Number.isFinite(priceNumber) &&
    priceNumber > 0 &&
    Number.isFinite(compareNumber) &&
    compareNumber > priceNumber
      ? Math.round(((compareNumber - priceNumber) / compareNumber) * 100)
      : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert state={state} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Basic information
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              The name and description customers see on the storefront.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="product-name" className={adminLabelClass}>
                  Product name <span className="text-danger">*</span>
                </label>
                <input
                  id="product-name"
                  type="text"
                  value={values.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="e.g. Aria Velvet Sofa"
                  maxLength={120}
                  autoComplete="off"
                  aria-invalid={errors.name ? "true" : undefined}
                  aria-describedby={errors.name ? "product-name-error" : undefined}
                  className={adminInputClass(Boolean(errors.name))}
                />
                <FieldError id="product-name-error" message={errors.name} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="product-slug" className={adminLabelClass}>
                    URL slug
                  </label>
                  <input
                    id="product-slug"
                    type="text"
                    value={values.slug}
                    onChange={(event) => update("slug", event.target.value)}
                    placeholder={slugPreview || "baby-girl-gift-hamper"}
                    maxLength={80}
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={errors.slug ? "true" : undefined}
                    aria-describedby={
                      errors.slug ? "product-slug-error" : "product-slug-help"
                    }
                    className={adminInputClass(Boolean(errors.slug))}
                  />
                  <FieldError id="product-slug-error" message={errors.slug} />
                  <p id="product-slug-help" className={adminHelpClass}>
                    Leave blank to use{" "}
                    <span className="font-medium text-ink">
                      {slugPreview || "auto-generated-slug"}
                    </span>
                    . Lowercase letters, numbers and hyphens only.
                  </p>
                </div>

                <div>
                  <label htmlFor="product-category" className={adminLabelClass}>
                    Category
                  </label>
                  <select
                    id="product-category"
                    value={values.categoryId}
                    onChange={(event) =>
                      update("categoryId", event.target.value)
                    }
                    aria-invalid={errors.categoryId ? "true" : undefined}
                    aria-describedby={
                      errors.categoryId
                        ? "product-category-error"
                        : undefined
                    }
                    className={adminSelectClass(Boolean(errors.categoryId))}
                  >
                    <option value="">Uncategorised</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id="product-category-error"
                    message={errors.categoryId}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="product-short-description"
                  className={adminLabelClass}
                >
                  Short description
                </label>
                <textarea
                  id="product-short-description"
                  rows={2}
                  value={values.shortDescription}
                  onChange={(event) =>
                    update("shortDescription", event.target.value)
                  }
                  placeholder="One-line summary shown under the product name"
                  maxLength={200}
                  aria-invalid={
                    errors.shortDescription ? "true" : undefined
                  }
                  aria-describedby={
                    errors.shortDescription
                      ? "product-short-description-error"
                      : "product-short-description-help"
                  }
                  className={adminTextareaClass(
                    Boolean(errors.shortDescription),
                  )}
                />
                <div className="flex items-start justify-between gap-3">
                  <FieldError
                    id="product-short-description-error"
                    message={errors.shortDescription}
                  />
                  <p
                    id="product-short-description-help"
                    className="mt-1.5 shrink-0 text-xs text-ink-soft"
                  >
                    {values.shortDescription.length} / 200
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="product-description" className={adminLabelClass}>
                  Full description
                </label>
                <textarea
                  id="product-description"
                  rows={8}
                  value={values.description}
                  onChange={(event) =>
                    update("description", event.target.value)
                  }
                  placeholder="Materials, dimensions, care instructions and anything else customers should know."
                  maxLength={5000}
                  aria-invalid={errors.description ? "true" : undefined}
                  aria-describedby={
                    errors.description
                      ? "product-description-error"
                      : "product-description-help"
                  }
                  className={adminTextareaClass(Boolean(errors.description))}
                />
                <div className="flex items-start justify-between gap-3">
                  <FieldError
                    id="product-description-error"
                    message={errors.description}
                  />
                  <p
                    id="product-description-help"
                    className="mt-1.5 shrink-0 text-xs text-ink-soft"
                  >
                    {values.description.length} / 5000
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Options (sizes &amp; colours)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              Leave blank when the product has no options. Customers pick from
              these on the product page.
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <label htmlFor="product-sizes" className={adminLabelClass}>
                  Sizes
                </label>
                <textarea
                  id="product-sizes"
                  rows={2}
                  value={values.sizes}
                  onChange={(event) => update("sizes", event.target.value)}
                  placeholder="Standard, Queen"
                  aria-invalid={errors.sizes ? "true" : undefined}
                  aria-describedby={
                    errors.sizes ? "product-sizes-error" : "product-sizes-help"
                  }
                  className={adminTextareaClass(Boolean(errors.sizes))}
                />
                <FieldError id="product-sizes-error" message={errors.sizes} />
                <p id="product-sizes-help" className={adminHelpClass}>
                  Separate sizes with commas or put one per line (e.g. Small,
                  Medium, Large). Up to 20.
                </p>
              </div>

              <div>
                <label htmlFor="product-colors" className={adminLabelClass}>
                  Colours
                </label>
                <textarea
                  id="product-colors"
                  rows={4}
                  value={values.colors}
                  onChange={(event) => update("colors", event.target.value)}
                  placeholder={"Forest Green:#1F5A50\nDeep Teal:#0F4C4C"}
                  spellCheck={false}
                  aria-invalid={errors.colors ? "true" : undefined}
                  aria-describedby={
                    errors.colors
                      ? "product-colors-error"
                      : "product-colors-help"
                  }
                  className={`${adminTextareaClass(Boolean(errors.colors))} font-mono text-xs`}
                />
                <FieldError id="product-colors-error" message={errors.colors} />
                <p id="product-colors-help" className={adminHelpClass}>
                  One colour per line as{" "}
                  <span className="font-medium text-ink">Name:#HEX</span> (for
                  example Forest Green:#1F5A50). Up to 20.
                </p>

                {colorPreview.length > 0 ? (
                  <ul
                    aria-label="Colour preview"
                    className="mt-3 flex flex-wrap gap-2"
                  >
                    {colorPreview.map((color, index) => (
                      <li
                        key={`${color.name}-${index}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-xs text-ink"
                      >
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-full border border-line"
                          style={{ backgroundColor: color.hex }}
                        />
                        {color.name}
                        <span className="text-ink-soft">{color.hex}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Pricing &amp; stock
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="product-price" className={adminLabelClass}>
                  Price (Rs.) <span className="text-danger">*</span>
                </label>
                <input
                  id="product-price"
                  type="text"
                  inputMode="decimal"
                  value={values.price}
                  onChange={(event) => update("price", event.target.value)}
                  placeholder="89500"
                  autoComplete="off"
                  aria-invalid={errors.price ? "true" : undefined}
                  aria-describedby={errors.price ? "product-price-error" : undefined}
                  className={adminInputClass(Boolean(errors.price))}
                />
                <FieldError id="product-price-error" message={errors.price} />
              </div>

              <div>
                <label htmlFor="product-compare-at" className={adminLabelClass}>
                  Compare-at price (Rs.)
                </label>
                <input
                  id="product-compare-at"
                  type="text"
                  inputMode="decimal"
                  value={values.compareAtPrice}
                  onChange={(event) =>
                    update("compareAtPrice", event.target.value)
                  }
                  placeholder="Optional — shows a strike-through price"
                  autoComplete="off"
                  aria-invalid={errors.compareAtPrice ? "true" : undefined}
                  aria-describedby={
                    errors.compareAtPrice
                      ? "product-compare-at-error"
                      : "product-compare-at-help"
                  }
                  className={adminInputClass(Boolean(errors.compareAtPrice))}
                />
                <FieldError
                  id="product-compare-at-error"
                  message={errors.compareAtPrice}
                />
                <p id="product-compare-at-help" className={adminHelpClass}>
                  Must be higher than the regular price.
                  {discountPreview !== null
                    ? ` Customers see a ${discountPreview}% saving.`
                    : ""}
                </p>
              </div>

              <div>
                <label htmlFor="product-stock" className={adminLabelClass}>
                  Stock quantity <span className="text-danger">*</span>
                </label>
                <input
                  id="product-stock"
                  type="text"
                  inputMode="numeric"
                  value={values.stock}
                  onChange={(event) => update("stock", event.target.value)}
                  placeholder="0"
                  autoComplete="off"
                  aria-invalid={errors.stock ? "true" : undefined}
                  aria-describedby={
                    errors.stock ? "product-stock-error" : "product-stock-help"
                  }
                  className={adminInputClass(Boolean(errors.stock))}
                />
                <FieldError id="product-stock-error" message={errors.stock} />
                <p id="product-stock-help" className={adminHelpClass}>
                  Stock goes down automatically when an order is placed. Set to
                  0 to mark the product out of stock.
                </p>
              </div>
            </div>
          </section>

          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Visibility &amp; badges
            </h2>
            <div className="mt-4 space-y-3">
              {toggleOptions.map((option) => (
                <label
                  key={option.key}
                  htmlFor={`product-${option.key}`}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-line/70 px-3.5 py-3 transition-colors hover:border-brand/30 hover:bg-brand-soft/40"
                >
                  <input
                    id={`product-${option.key}`}
                    type="checkbox"
                    checked={values[option.key]}
                    onChange={(event) =>
                      update(option.key, event.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                  />
                  <span>
                    <span className="block text-sm font-medium text-ink">
                      {option.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                      {option.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/products" className={adminSecondaryButton}>
          Cancel
        </Link>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <button
            type="submit"
            disabled={pending}
            className={`${adminPrimaryButton} sm:min-w-44`}
          >
            {pending ? (
              <>
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save aria-hidden="true" className="h-4 w-4" />
                {mode === "create" ? "Create product" : "Save changes"}
              </>
            )}
          </button>
          {mode === "create" ? (
            <p className="text-xs text-ink-soft">
              Next step: upload product photos.
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
