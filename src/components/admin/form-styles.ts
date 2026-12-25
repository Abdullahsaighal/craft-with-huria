export const adminCardClass =
  "rounded-2xl border border-line bg-white shadow-sm";

export const adminInputBase =
  "w-full rounded-xl border bg-sand-light/60 px-4 text-sm text-ink placeholder:text-ink-soft/60 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60";

export const adminLabelClass = "mb-1.5 block text-sm font-medium text-ink";

export const adminHelpClass = "mt-1.5 text-xs leading-relaxed text-ink-soft";

export const adminErrorClass = "mt-1.5 text-xs font-medium text-danger";

export const adminPrimaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60";

export const adminSecondaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-60";

export const adminSmallButton =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-xs font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-50";

export const adminSmallPrimaryButton =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-brand px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50";

export const adminSmallDangerButton =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-danger/25 bg-white px-3.5 text-xs font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-50";

export const adminDangerButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-danger/25 bg-white px-5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5 disabled:cursor-not-allowed disabled:opacity-60";

export function adminInputClass(hasError = false): string {
  return `${adminInputBase} h-11 ${hasError ? "border-danger/60" : "border-line"}`;
}

export function adminTextareaClass(hasError = false): string {
  return `${adminInputBase} min-h-28 py-3 ${hasError ? "border-danger/60" : "border-line"}`;
}

export function adminSelectClass(hasError = false): string {
  return `${adminInputBase} h-11 ${hasError ? "border-danger/60" : "border-line"}`;
}
