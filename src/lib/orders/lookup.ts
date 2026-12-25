const orderNumberPattern = /^[A-Z0-9][A-Z0-9-]{3,39}$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneAllowedPattern = /^[0-9+\-\s()]+$/;

export function normalizeOrderNumber(input: string): string {
  return input.trim().toUpperCase();
}

export function isValidOrderNumber(input: string): boolean {
  return orderNumberPattern.test(normalizeOrderNumber(input));
}

export function isUuid(input: string): boolean {
  return uuidPattern.test(input.trim());
}

export function normalizePhoneDigits(input: string): string {
  let digits = input.replace(/\D/g, "");

  if (digits.startsWith("0092")) {
    digits = digits.slice(2);
  }

  if (
    digits.startsWith("92") &&
    (digits.length === 11 || digits.length === 12)
  ) {
    return `0${digits.slice(2)}`;
  }

  if (digits.startsWith("3") && digits.length === 10) {
    return `0${digits}`;
  }

  return digits;
}

export type NormalizedContact =
  | { type: "email"; value: string }
  | { type: "phone"; value: string };

export function normalizeContact(input: string): NormalizedContact | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (trimmed.includes("@")) {
    const email = trimmed.toLowerCase();
    if (email.length > 120 || !emailPattern.test(email)) return null;
    return { type: "email", value: email };
  }

  if (!phoneAllowedPattern.test(trimmed)) return null;
  const rawDigits = trimmed.replace(/\D/g, "");
  if (rawDigits.length < 10 || rawDigits.length > 15) return null;
  return { type: "phone", value: normalizePhoneDigits(trimmed) };
}

export function contactMatchesOrder(
  order: { customerPhone: string; customerEmail: string | null },
  rawContact: string,
): boolean {
  const contact = normalizeContact(rawContact);
  if (!contact) return false;

  if (contact.type === "email") {
    return (
      (order.customerEmail ?? "").trim().toLowerCase() === contact.value
    );
  }

  return normalizePhoneDigits(order.customerPhone) === contact.value;
}
