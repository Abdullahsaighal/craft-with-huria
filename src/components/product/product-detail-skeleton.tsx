export function ProductDetailSkeleton() {
  return (
    <div aria-hidden="true" className="container-page pb-16 pt-6 sm:pt-8">
      <div className="skeleton h-3 w-56 max-w-full" />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="skeleton aspect-[4/5] w-full rounded-3xl" />
          <div className="mt-4 flex gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="skeleton aspect-square w-20 rounded-xl"
              />
            ))}
          </div>
        </div>

        <div>
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-3 h-10 w-4/5 max-w-md" />
          <div className="skeleton mt-4 h-4 w-full max-w-lg" />
          <div className="skeleton mt-2 h-4 w-2/3 max-w-sm" />
          <div className="skeleton mt-6 h-8 w-40" />
          <div className="skeleton mt-4 h-4 w-32" />

          <div className="mt-8 flex gap-2.5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="skeleton h-10 w-28 rounded-full"
              />
            ))}
          </div>
          <div className="skeleton mt-7 h-10 w-36 rounded-full" />
          <div className="skeleton mt-8 h-12 w-full max-w-xs rounded-full" />
          <div className="skeleton mt-4 h-4 w-56 max-w-full" />
        </div>
      </div>
    </div>
  );
}
