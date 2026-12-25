export interface ProductReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewDistributionBucket {
  rating: number;
  count: number;
  percent: number;
}

export interface ReviewSummary {
  count: number;
  average: number | null;
  distribution: ReviewDistributionBucket[];
}

export interface ReviewFormValues {
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
}

export type ReviewFieldName =
  | "customerName"
  | "customerEmail"
  | "rating"
  | "comment";

export type ReviewFieldErrors = Partial<Record<ReviewFieldName, string>>;

export interface ReviewSubmitState {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: ReviewFieldErrors;
}
