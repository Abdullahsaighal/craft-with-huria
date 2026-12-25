import type { ProductReview } from "@/types/reviews";

/**
 * Placeholder reviews shown only while Supabase is not configured (same idea
 * as the sample catalog). Live reviews always come from the database and are
 * visible only after an admin approves them.
 */
export const sampleReviewsByProductId: Record<string, ProductReview[]> = {
  "sample-1": [
    {
      id: "sample-review-1",
      customerName: "Ayesha K.",
      rating: 5,
      comment:
        "Ordered this for my niece's arrival and my sister loved it. The packing and details were even prettier in person.",
      createdAt: "2026-11-18T10:15:00.000Z",
    },
    {
      id: "sample-review-2",
      customerName: "Hamza R.",
      rating: 5,
      comment:
        "Beautiful hamper with everything a new baby needs. The name plaque was customised exactly as we asked.",
      createdAt: "2026-10-29T14:40:00.000Z",
    },
  ],
  "sample-2": [
    {
      id: "sample-review-3",
      customerName: "Sana M.",
      rating: 5,
      comment:
        "Booked the romantic combo for our anniversary and it looked stunning. The teddy and bouquets were lovely quality.",
      createdAt: "2026-10-06T08:05:00.000Z",
    },
    {
      id: "sample-review-4",
      customerName: "Bilal A.",
      rating: 4,
      comment:
        "Great surprise setup and the team coordinated delivery on time. Highly recommended.",
      createdAt: "2026-09-21T17:20:00.000Z",
    },
  ],
  "sample-3": [
    {
      id: "sample-review-5",
      customerName: "Maryam T.",
      rating: 5,
      comment:
        "The hanger set was so neatly made and the name lettering was perfect. Everyone at the baby shower asked where it was from!",
      createdAt: "2026-11-02T09:30:00.000Z",
    },
  ],
  "sample-4": [
    {
      id: "sample-review-6",
      customerName: "Usman J.",
      rating: 5,
      comment:
        "Sent this chocolate bouquet to my friend and she was delighted. Fresh stock and lovely wrapping.",
      createdAt: "2026-11-09T11:10:00.000Z",
    },
    {
      id: "sample-review-7",
      customerName: "Zara N.",
      rating: 4,
      comment:
        "Really pretty bouquet and generous chocolate bars. Delivery was quick too.",
      createdAt: "2026-10-14T13:45:00.000Z",
    },
  ],
  "sample-5": [
    {
      id: "sample-review-8",
      customerName: "Nida H.",
      rating: 5,
      comment:
        "Bought the grooming hamper for my husband's birthday and he loved it. Genuine products and beautiful presentation.",
      createdAt: "2026-10-25T15:25:00.000Z",
    },
  ],
};
