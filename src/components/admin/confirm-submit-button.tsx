"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { adminSmallDangerButton } from "./form-styles";

export function ConfirmSubmitButton({
  children,
  message,
  className = adminSmallDangerButton,
}: {
  children: ReactNode;
  message: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
      className={className}
    >
      {pending ? (
        <>
          <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
          Working…
        </>
      ) : (
        children
      )}
    </button>
  );
}
