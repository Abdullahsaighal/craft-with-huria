import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

const sizeClasses: Record<NonNullable<StarRatingProps["size"]>, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-6 w-6",
};

export function StarRating({
  rating,
  size = "sm",
  className = "",
  label,
}: StarRatingProps) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <span
      role="img"
      aria-label={label ?? `Rated ${rating} out of 5 stars`}
      className={`inline-flex items-center gap-0.5 ${className}`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`${sizeClasses[size]} ${
            star <= filled
              ? "fill-accent-dark text-accent-dark"
              : "fill-transparent text-ink-soft/70"
          }`}
        />
      ))}
    </span>
  );
}
