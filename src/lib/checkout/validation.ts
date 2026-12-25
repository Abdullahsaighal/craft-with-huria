export const paymentMethods = ["cod", "bank_transfer"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const provinceOptions = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
] as const;

export const checkoutFieldNames = [
  "customerName",
  "customerPhone",
  "customerEmail",
  "addressLine1",
  "addressLine2",
  "city",
  "province",
  "postalCode",
  "notes",
  "paymentMethod",
] as const;

export type CheckoutFieldName = (typeof checkoutFieldNames)[number];
export type CheckoutFieldErrors = Partial<
  Record<CheckoutFieldName, string>
>;

export interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
  paymentMethod: PaymentMethod | "";
}

export interface CheckoutFormValidation {
  values: CheckoutFormValues;
  errors: CheckoutFieldErrors;
}

export const initialCheckoutValues: CheckoutFormValues = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  province: "",
  postalCode: "",
  notes: "",
  paymentMethod: "cod",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneAllowedPattern = /^[0-9+\-\s()]+$/;
const postalCodePattern = /^[A-Za-z0-9 -]{3,20}$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateCheckoutForm(
  input: Partial<Record<keyof CheckoutFormValues, unknown>>,
): CheckoutFormValidation {
  const rawProvince = text(input.province);
  const matchedProvince = rawProvince
    ? provinceOptions.find(
        (option) => option.toLowerCase() === rawProvince.toLowerCase(),
      ) ?? ""
    : "";

  const values: CheckoutFormValues = {
    customerName: text(input.customerName),
    customerPhone: text(input.customerPhone),
    customerEmail: text(input.customerEmail),
    addressLine1: text(input.addressLine1),
    addressLine2: text(input.addressLine2),
    city: text(input.city),
    province: matchedProvince || rawProvince,
    postalCode: text(input.postalCode),
    notes: text(input.notes),
    paymentMethod: paymentMethods.includes(
      text(input.paymentMethod) as PaymentMethod,
    )
      ? (text(input.paymentMethod) as PaymentMethod)
      : "",
  };

  const errors: CheckoutFieldErrors = {};

  if (values.customerName.length < 2) {
    errors.customerName = "Please enter your full name.";
  } else if (values.customerName.length > 80) {
    errors.customerName = "Name must be 80 characters or fewer.";
  }

  if (!values.customerPhone) {
    errors.customerPhone = "Please enter your phone number.";
  } else if (!phoneAllowedPattern.test(values.customerPhone)) {
    errors.customerPhone =
      "Please enter a valid phone number (digits, spaces and + allowed).";
  } else {
    const digits = values.customerPhone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      errors.customerPhone =
        "Please enter a valid phone number with 10 to 15 digits.";
    }
  }

  if (
    values.customerEmail &&
    (values.customerEmail.length > 120 ||
      !emailPattern.test(values.customerEmail))
  ) {
    errors.customerEmail = "Please enter a valid email address.";
  }

  if (values.addressLine1.length < 5) {
    errors.addressLine1 = "Please enter your full street address.";
  } else if (values.addressLine1.length > 200) {
    errors.addressLine1 = "Address must be 200 characters or fewer.";
  }

  if (values.addressLine2.length > 200) {
    errors.addressLine2 = "Address line 2 must be 200 characters or fewer.";
  }

  if (values.city.length < 2) {
    errors.city = "Please enter your city.";
  } else if (values.city.length > 80) {
    errors.city = "City must be 80 characters or fewer.";
  }

  if (rawProvince && !matchedProvince) {
    errors.province = "Please choose a province from the list.";
  } else if (matchedProvince) {
    values.province = matchedProvince;
  }

  if (values.postalCode && !postalCodePattern.test(values.postalCode)) {
    errors.postalCode = "Please enter a valid postal code.";
  }

  if (values.notes.length > 500) {
    errors.notes = "Order notes must be 500 characters or fewer.";
  }

  if (!values.paymentMethod) {
    errors.paymentMethod = "Please choose a payment method.";
  }

  return { values, errors };
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
  size: string | null;
  color: string | null;
}

export interface OrderItemsValidation {
  items: OrderItemInput[] | null;
  error: string | null;
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function optionalVariant(value: unknown): string | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 60) return undefined;
  return trimmed;
}

export function parseOrderItems(raw: unknown): OrderItemsValidation {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { items: null, error: "Your cart is empty. Please add an item before checking out." };
  }

  if (raw.length > 50) {
    return { items: null, error: "Your cart has too many different items. Please split it into smaller orders." };
  }

  const items: OrderItemInput[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      return { items: null, error: "Your cart contains an invalid item. Please review your cart and try again." };
    }

    const record = entry as Record<string, unknown>;
    const productId =
      typeof record.productId === "string" ? record.productId.trim() : "";

    if (!uuidPattern.test(productId)) {
      return { items: null, error: "One of the items in your cart is no longer available. Please remove it from your cart and try again." };
    }

    const quantity = record.quantity;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return { items: null, error: "Invalid quantity in cart. Please review your cart and try again." };
    }

    const color = optionalVariant(record.color);
    const size = optionalVariant(record.size);
    if (color === undefined || size === undefined) {
      return { items: null, error: "Invalid product option in cart. Please review your cart and try again." };
    }

    items.push({ productId, quantity, color, size });
  }

  return { items, error: null };
}
