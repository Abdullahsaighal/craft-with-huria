import type {
  ReviewFieldErrors,
  ReviewFormValues,
  ReviewSubmitState,
} from "@/types/reviews";

export const REVIEW_NAME_MIN = 2;
export const REVIEW_NAME_MAX = 80;
export const REVIEW_COMMENT_MIN = 5;
export const REVIEW_COMMENT_MAX = 1500;
export const REVIEW_EMAIL_MAX = 254;
export const REVIEW_RATING_MIN = 1;
export const REVIEW_RATING_MAX = 5;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const controlCharsPattern = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

export const initialReviewFormValues: ReviewFormValues = {
  customerName: "",
  customerEmail: "",
  rating: 0,
  comment: "",
};

export const initialReviewSubmitState: ReviewSubmitState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

export interface ReviewFormInput {
  customerName?: unknown;
  customerEmail?: unknown;
  rating?: unknown;
  comment?: unknown;
}

export interface ReviewValidationResult {
  values: ReviewFormValues;
  errors: ReviewFieldErrors;
  isValid: boolean;
}

function readString(value: unknown): string {
  return typeof value === "string"
    ? value.replace(controlCharsPattern, "").replace(/\r\n?/g, "\n")
    : "";
}

function parseRating(value: unknown): number {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : 0;
  }

  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isInteger(parsed) ? parsed : 0;
  }

  return 0;
}

export function validateReviewForm(
  input: ReviewFormInput,
): ReviewValidationResult {
  const errors: ReviewFieldErrors = {};

  const customerName = readString(input.customerName).trim().replace(/\s+/g, " ");
  if (!customerName) {
    errors.customerName = "Please enter your name.";
  } else if (customerName.length < REVIEW_NAME_MIN) {
    errors.customerName = `Name must be at least ${REVIEW_NAME_MIN} characters.`;
  } else if (customerName.length > REVIEW_NAME_MAX) {
    errors.customerName = `Name must be ${REVIEW_NAME_MAX} characters or fewer.`;
  }

  const customerEmail = readString(input.customerEmail).trim().toLowerCase();
  if (customerEmail) {
    if (customerEmail.length > REVIEW_EMAIL_MAX) {
      errors.customerEmail = `Email must be ${REVIEW_EMAIL_MAX} characters or fewer.`;
    } else if (!emailPattern.test(customerEmail)) {
      errors.customerEmail = "Please enter a valid email address.";
    }
  }

  const rating = parseRating(input.rating);
  if (rating < REVIEW_RATING_MIN || rating > REVIEW_RATING_MAX) {
    errors.rating = "Please choose a star rating.";
  }

  const comment = readString(input.comment)
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .trim();

  if (!comment) {
    errors.comment = "Please share a few words about this product.";
  } else if (comment.length < REVIEW_COMMENT_MIN) {
    errors.comment = `Review must be at least ${REVIEW_COMMENT_MIN} characters.`;
  } else if (comment.length > REVIEW_COMMENT_MAX) {
    errors.comment = `Review must be ${REVIEW_COMMENT_MAX} characters or fewer.`;
  }

  return {
    values: { customerName, customerEmail, rating, comment },
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
