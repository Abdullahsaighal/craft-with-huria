export function CheckoutSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      <div className="space-y-5">
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className="rounded-3xl border border-line bg-white p-5 sm:p-6"
          >
            <div className="skeleton h-6 w-44" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-11 w-full" />
              </div>
              <div className="space-y-2">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-11 w-full" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-11 w-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4 rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="skeleton h-6 w-40" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-12 w-full rounded-full" />
      </div>
    </div>
  );
}
