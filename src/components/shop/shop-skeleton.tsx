export function ShopSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="border-b border-line/70 bg-sand py-10 sm:py-12">
        <div className="container-page">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton mt-4 h-9 w-64 max-w-full" />
          <div className="skeleton mt-3 h-4 w-full max-w-xl" />
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="skeleton h-9 w-24 shrink-0 rounded-full"
            />
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <div className="hidden space-y-4 lg:block">
            <div className="skeleton h-4 w-20" />
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="skeleton h-8 w-full" />
            ))}
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-8 w-full" />
          </div>

          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="skeleton h-11 w-full max-w-md rounded-full" />
              <div className="skeleton h-10 w-44 rounded-full" />
            </div>
            <div className="mt-4 skeleton h-4 w-40" />

            <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index}>
                  <div className="skeleton aspect-[4/5] rounded-2xl" />
                  <div className="skeleton mt-3 h-3 w-20" />
                  <div className="skeleton mt-2 h-4 w-3/4" />
                  <div className="skeleton mt-2 h-4 w-24" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
