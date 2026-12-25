export function isNextRedirectError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const digest = (error as { digest?: unknown }).digest;
  const message = (error as { message?: unknown }).message;
  return (
    (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) ||
    (typeof message === "string" && message.includes("NEXT_REDIRECT"))
  );
}
