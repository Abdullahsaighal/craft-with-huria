"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { ImageIcon, Loader2, Save } from "lucide-react";
import { slugify } from "@/lib/format";
import { isNextRedirectError } from "@/lib/admin/redirect";
import {
  createCategoryAction,
  updateCategoryAction,
} from "@/app/admin/(dashboard)/categories/actions";
import type { AdminActionState, CategoryFormInput } from "@/types/admin";
import {
  adminCardClass,
  adminHelpClass,
  adminInputClass,
  adminLabelClass,
  adminPrimaryButton,
  adminSecondaryButton,
  adminTextareaClass,
} from "./form-styles";
import { FieldError, FormAlert } from "./form-feedback";

interface CategoryFormProps {
  mode: "create" | "edit";
  categoryId?: string;
  initialValues: CategoryFormInput;
}

export function CategoryForm({
  mode,
  categoryId,
  initialValues,
}: CategoryFormProps) {
  const [values, setValues] = useState<CategoryFormInput>(initialValues);
  const [state, setState] = useState<AdminActionState>({
    status: "idle",
    message: "",
    fieldErrors: {},
  });
  const [pending, setPending] = useState(false);

  const errors = state.fieldErrors;

  function update<K extends keyof CategoryFormInput>(
    key: K,
    value: CategoryFormInput[K],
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
          ? await createCategoryAction(values)
          : await updateCategoryAction(categoryId ?? "", values);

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
  const imagePreview =
    /^https?:\/\/.+/i.test(values.imageUrl.trim()) ? values.imageUrl.trim() : "";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert state={state} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className={`${adminCardClass} p-5 sm:p-6`}>
          <h2 className="text-base font-semibold text-ink">
            Category details
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Categories group products in the shop navigation and filters.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="category-name" className={adminLabelClass}>
                Name <span className="text-danger">*</span>
              </label>
              <input
                id="category-name"
                type="text"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="e.g. Chocolate Bouquets"
                maxLength={80}
                autoComplete="off"
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? "category-name-error" : undefined}
                className={adminInputClass(Boolean(errors.name))}
              />
              <FieldError id="category-name-error" message={errors.name} />
            </div>

            <div>
              <label htmlFor="category-slug" className={adminLabelClass}>
                URL slug
              </label>
              <input
                id="category-slug"
                type="text"
                value={values.slug}
                onChange={(event) => update("slug", event.target.value)}
                placeholder={slugPreview || "chocolate-bouquets"}
                maxLength={80}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={errors.slug ? "true" : undefined}
                aria-describedby={
                  errors.slug ? "category-slug-error" : "category-slug-help"
                }
                className={adminInputClass(Boolean(errors.slug))}
              />
              <FieldError id="category-slug-error" message={errors.slug} />
              <p id="category-slug-help" className={adminHelpClass}>
                Leave blank to use{" "}
                <span className="font-medium text-ink">
                  {slugPreview || "auto-generated-slug"}
                </span>
                . Lowercase letters, numbers and hyphens only.
              </p>
            </div>

            <div>
              <label htmlFor="category-description" className={adminLabelClass}>
                Description
              </label>
              <textarea
                id="category-description"
                rows={4}
                value={values.description}
                onChange={(event) =>
                  update("description", event.target.value)
                }
                placeholder="A short introduction shown on the category page."
                maxLength={500}
                aria-invalid={errors.description ? "true" : undefined}
                aria-describedby={
                  errors.description
                    ? "category-description-error"
                    : "category-description-help"
                }
                className={adminTextareaClass(Boolean(errors.description))}
              />
              <div className="flex items-start justify-between gap-3">
                <FieldError
                  id="category-description-error"
                  message={errors.description}
                />
                <p
                  id="category-description-help"
                  className="mt-1.5 shrink-0 text-xs text-ink-soft"
                >
                  {values.description.length} / 500
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className={`${adminCardClass} p-5 sm:p-6`}>
            <h2 className="text-base font-semibold text-ink">
              Image &amp; ordering
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="category-image-url" className={adminLabelClass}>
                  Image URL
                </label>
                <input
                  id="category-image-url"
                  type="url"
                  inputMode="url"
                  value={values.imageUrl}
                  onChange={(event) => update("imageUrl", event.target.value)}
                  placeholder="https://images.unsplash.com/…"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={errors.imageUrl ? "true" : undefined}
                  aria-describedby={
                    errors.imageUrl
                      ? "category-image-url-error"
                      : "category-image-url-help"
                  }
                  className={adminInputClass(Boolean(errors.imageUrl))}
                />
                <FieldError
                  id="category-image-url-error"
                  message={errors.imageUrl}
                />
                <p id="category-image-url-help" className={adminHelpClass}>
                  Optional. Paste a public https:// image URL used on the
                  category card. Leave blank to use a crisp placeholder.
                </p>

                {imagePreview ? (
                  <div className="relative mt-3 h-32 w-full overflow-hidden rounded-xl border border-line bg-sand-light">
                    <Image
                      src={imagePreview}
                      alt="Category image preview"
                      fill
                      sizes="(min-width: 1280px) 360px, 100vw"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="mt-3 flex h-24 items-center justify-center gap-2 rounded-xl border border-dashed border-line text-xs text-ink-soft">
                    <ImageIcon aria-hidden="true" className="h-4 w-4" />
                    Image preview appears here
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="category-sort-order" className={adminLabelClass}>
                  Sort order
                </label>
                <input
                  id="category-sort-order"
                  type="text"
                  inputMode="numeric"
                  value={values.sortOrder}
                  onChange={(event) => update("sortOrder", event.target.value)}
                  placeholder="0"
                  autoComplete="off"
                  aria-invalid={errors.sortOrder ? "true" : undefined}
                  aria-describedby={
                    errors.sortOrder
                      ? "category-sort-order-error"
                      : "category-sort-order-help"
                  }
                  className={adminInputClass(Boolean(errors.sortOrder))}
                />
                <FieldError
                  id="category-sort-order-error"
                  message={errors.sortOrder}
                />
                <p id="category-sort-order-help" className={adminHelpClass}>
                  Lower numbers appear first in the shop. Ties are sorted by
                  name.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/categories" className={adminSecondaryButton}>
          Cancel
        </Link>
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
              {mode === "create" ? "Create category" : "Save changes"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
