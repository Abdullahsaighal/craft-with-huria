import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { OrderItemSummary } from "@/types/orders";

export function OrderItemsList({ items }: { items: OrderItemSummary[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        No item details are available for this order.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const variant = [item.selectedColor, item.selectedSize]
          .filter(Boolean)
          .join(" / ");

        return (
          <li
            key={item.id}
            className="flex items-start gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
          >
            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-ink-soft">
                  <ImageOff aria-hidden="true" className="h-4 w-4" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug text-ink">
                {item.productSlug ? (
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="underline-offset-4 transition-colors hover:text-brand hover:underline"
                  >
                    {item.productName}
                  </Link>
                ) : (
                  item.productName
                )}
              </p>
              {variant ? (
                <p className="mt-0.5 text-xs text-ink-soft">{variant}</p>
              ) : null}
              <p className="mt-1 text-xs text-ink-soft">
                Qty {item.quantity} &times; {formatPrice(item.unitPrice)}
              </p>
            </div>

            <p className="shrink-0 text-sm font-semibold text-ink">
              {formatPrice(item.lineTotal)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
