import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { AdminActionState } from "@/types/admin";

export function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-danger">
      {message}
    </p>
  );
}

export function FormAlert({ state }: { state: AdminActionState }) {
  if (state.status === "idle" || !state.message) return null;

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/5 px-4 py-3 text-sm text-success"
      >
        <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{state.message}</span>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{state.message}</span>
    </div>
  );
}
