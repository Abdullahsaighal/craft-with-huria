"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  PRODUCT_IMAGE_ACCEPT,
  PRODUCT_IMAGE_BUCKET,
  PRODUCT_IMAGE_MAX_BYTES,
  buildProductImagePath,
  validateImageFile,
} from "@/lib/admin/images";
import { isNextRedirectError } from "@/lib/admin/redirect";
import { validateImageAlt } from "@/lib/admin/validation";
import {
  addProductImageAction,
  deleteProductImageAction,
  moveProductImageAction,
  updateProductImageAltAction,
} from "@/app/admin/(dashboard)/products/actions";
import type { AdminProductImage } from "@/types/admin";
import {
  adminCardClass,
  adminHelpClass,
  adminInputClass,
  adminSmallButton,
  adminSmallDangerButton,
  adminSmallPrimaryButton,
} from "./form-styles";
import { FieldError } from "./form-feedback";

function createUniquePart(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

interface ProductImagesManagerProps {
  productId: string;
  productName: string;
  images: AdminProductImage[];
}

export function ProductImagesManager({
  productId,
  productName,
  images,
}: ProductImagesManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0 || uploading) return;

    setUploadError(null);
    setUploadNotice(null);

    const altCheck = validateImageAlt(alt);
    if (altCheck.error) {
      setUploadError(altCheck.error);
      event.target.value = "";
      return;
    }

    for (const file of files) {
      const fileError = validateImageFile(file);
      if (fileError) {
        setUploadError(`${file.name}: ${fileError}`);
        event.target.value = "";
        return;
      }
    }

    setUploading(true);
    let uploadedCount = 0;

    try {
      const supabase = createSupabaseBrowserClient();

      for (const file of files) {
        const path = buildProductImagePath(
          productId,
          file.type,
          createUniquePart(),
        );
        if (!path) {
          setUploadError(`${file.name}: unsupported image type.`);
          break;
        }

        const { error: storageError } = await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .upload(path, file, {
            contentType: file.type,
            cacheControl: "31536000",
            upsert: false,
          });

        if (storageError) {
          console.error(
            "[admin/products] Storage upload failed:",
            storageError.message,
          );
          setUploadError(
            storeErrorToMessage(storageError.message, file.name),
          );
          break;
        }

        const { data: publicUrlData } = supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .getPublicUrl(path);
        const publicUrl = publicUrlData.publicUrl;

        if (!publicUrl) {
          await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
          setUploadError(`${file.name}: could not resolve the image URL.`);
          break;
        }

        const result = await addProductImageAction({
          productId,
          url: publicUrl,
          alt: altCheck.value,
        });

        if (result.status === "error") {
          await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
          setUploadError(result.message);
          break;
        }

        uploadedCount += 1;
      }
    } catch (error) {
      if (!isNextRedirectError(error)) {
        console.error("[admin/products] Image upload error:", error);
        setUploadError(
          "Upload failed. Check your connection and storage permissions, then try again.",
        );
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }

    if (uploadedCount > 0) {
      setUploadNotice(
        uploadedCount === 1
          ? "Image uploaded."
          : `${uploadedCount} images uploaded.`,
      );
      setAlt("");
    }
  }

  return (
    <div className="space-y-6">
      <section className={`${adminCardClass} p-5 sm:p-6`}>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Upload aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink">Add images</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              JPG, PNG, WebP or AVIF, up to 5 MB each. You can select several
              files at once. The first image is used as the product cover.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="image-upload-alt" className="mb-1.5 block text-sm font-medium text-ink">
              Alt text (optional)
            </label>
            <input
              id="image-upload-alt"
              type="text"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder={`Describe the image, e.g. ${productName} front view`}
              maxLength={120}
              disabled={uploading}
              className={adminInputClass(false)}
            />
            <p className={adminHelpClass}>
              Used by screen readers and search engines. Applied to the images
              uploaded now — you can edit it per image afterwards.
            </p>
          </div>

          <div>
            <label htmlFor="image-upload-files" className="mb-1.5 block text-sm font-medium text-ink">
              Choose images
            </label>
            <input
              ref={inputRef}
              id="image-upload-files"
              type="file"
              accept={PRODUCT_IMAGE_ACCEPT}
              multiple
              disabled={uploading}
              onChange={handleFiles}
              className="block w-full cursor-pointer rounded-xl border border-dashed border-line bg-sand-light/60 px-4 py-3 text-sm text-ink-soft file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <p className={adminHelpClass}>
              Maximum size: {Math.round(PRODUCT_IMAGE_MAX_BYTES / (1024 * 1024))} MB
              per image.
            </p>
          </div>

          {uploading ? (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-line bg-sand-light/60 px-4 py-3 text-sm text-ink"
            >
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-brand" />
              Uploading images, please wait…
            </p>
          ) : null}

          {uploadError ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {uploadError}
            </div>
          ) : null}

          {uploadNotice ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
            >
              <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{uploadNotice}</span>
            </div>
          ) : null}
        </div>
      </section>

      <section className={`${adminCardClass} p-5 sm:p-6`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Product images
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              {images.length === 0
                ? "No images yet — add your first photo above."
                : `${images.length} ${images.length === 1 ? "image" : "images"} · use the arrows to change the order`}
            </p>
          </div>
        </div>

        {images.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-line px-5 py-10 text-center">
            <ImageIcon
              aria-hidden="true"
              className="mx-auto h-8 w-8 text-ink-soft/50"
            />
            <p className="mt-3 text-sm font-medium text-ink">
              No images yet
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Products without images show a placeholder in the store.
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {images.map((image, index) => (
              <ProductImageRow
                key={image.id}
                image={image}
                index={index}
                total={images.length}
                productId={productId}
                productName={productName}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function storeErrorToMessage(message: string, fileName: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("bucket not found")) {
    return "Storage bucket not set up yet. Run supabase/schema.sql and try again.";
  }
  if (
    lower.includes("row-level security") ||
    lower.includes("unauthorized") ||
    lower.includes("not allowed")
  ) {
    return `Could not upload ${fileName}: your account does not have storage permission.`;
  }
  if (lower.includes("payload too large") || lower.includes("too large")) {
    return `${fileName} is too large. Use images under 5 MB.`;
  }
  return `Could not upload ${fileName}. Please try again.`;
}

function ProductImageRow({
  image,
  index,
  total,
  productId,
  productName,
}: {
  image: AdminProductImage;
  index: number;
  total: number;
  productId: string;
  productName: string;
}) {
  const [alt, setAlt] = useState(image.alt);
  const [busy, setBusy] = useState<
    null | "alt" | "delete" | "up" | "down"
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const anyBusy = busy !== null;

  async function runAction(
    kind: "alt" | "delete" | "up" | "down",
    action: () => Promise<{ status: string; message: string }>,
  ) {
    if (anyBusy) return;
    setBusy(kind);
    setError(null);
    if (kind === "alt") setSaved(false);

    try {
      const result = await action();
      if (result.status === "error") {
        setError(result.message || "Something went wrong. Please try again.");
        return;
      }
      if (result.status === "success") {
        if (kind === "alt") setSaved(true);
        if (kind === "delete") {
          setSaved(false);
        }
      }
    } catch (actionError) {
      if (!isNextRedirectError(actionError)) {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setBusy(null);
    }
  }

  function handleSaveAlt() {
    const altCheck = validateImageAlt(alt);
    if (altCheck.error) {
      setError(altCheck.error);
      return;
    }
    if (altCheck.value === image.alt) {
      setSaved(true);
      setError(null);
      return;
    }
    void runAction("alt", () =>
      updateProductImageAltAction(image.id, productId, altCheck.value),
    );
  }

  function handleDelete() {
    if (
      !window.confirm(
        "Remove this image? It will be deleted from the store and storage.",
      )
    ) {
      return;
    }
    void runAction("delete", () =>
      deleteProductImageAction(image.id, productId),
    );
  }

  return (
    <li className="rounded-2xl border border-line p-3.5 sm:p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-line bg-sand-light sm:h-24 sm:w-24">
          <Image
            src={image.url}
            alt={image.alt || `${productName} image ${index + 1}`}
            fill
            sizes="(min-width: 640px) 96px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-soft">
              Image {index + 1}
            </span>
            {index === 0 ? (
              <span className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold leading-none text-brand">
                Cover
              </span>
            ) : null}
          </div>

          <div className="mt-2">
            <label
              htmlFor={`image-alt-${image.id}`}
              className="sr-only"
            >
              Alt text for image {index + 1}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={`image-alt-${image.id}`}
                type="text"
                value={alt}
                onChange={(event) => {
                  setAlt(event.target.value);
                  setSaved(false);
                  setError(null);
                }}
                placeholder="Describe this image for screen readers"
                maxLength={120}
                disabled={anyBusy}
                className={adminInputClass(false)}
              />
              <button
                type="button"
                onClick={handleSaveAlt}
                disabled={anyBusy}
                className={`${adminSmallPrimaryButton} h-11 shrink-0 px-4 sm:h-11`}
              >
                {busy === "alt" ? (
                  <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                ) : saved ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                ) : null}
                {saved ? "Saved" : "Save alt text"}
              </button>
            </div>
            <FieldError id={`image-alt-${image.id}-error`} message={error ?? undefined} />
            {error ? (
              <p role="alert" className="sr-only">
                {error}
              </p>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void runAction("up", () =>
                  moveProductImageAction(image.id, productId, "up"),
                )
              }
              disabled={anyBusy || index === 0}
              aria-label={`Move image ${index + 1} up`}
              className={adminSmallButton}
            >
              {busy === "up" ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              Move up
            </button>
            <button
              type="button"
              onClick={() =>
                void runAction("down", () =>
                  moveProductImageAction(image.id, productId, "down"),
                )
              }
              disabled={anyBusy || index === total - 1}
              aria-label={`Move image ${index + 1} down`}
              className={adminSmallButton}
            >
              {busy === "down" ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              Move down
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={anyBusy}
              aria-label={`Delete image ${index + 1}`}
              className={adminSmallDangerButton}
            >
              {busy === "delete" ? (
                <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              Delete
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
