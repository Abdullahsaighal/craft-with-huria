"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { adminPrimaryButton } from "@/components/admin/form-styles";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-danger/20 bg-white px-6 py-16 text-center shadow-sm">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle aria-hidden="true" className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-display text-2xl text-ink">
        Something went wrong in the admin panel
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
        The request could not be completed. Check your Supabase connection and
        permissions, then try again.
      </p>
      <button type="button" onClick={() => reset()} className={`mt-6 ${adminPrimaryButton}`}>
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}
