export function OrderPageSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col items-center rounded-3xl border border-line bg-white p-6 sm:p-10">
        <div className="skeleton h-16 w-16 rounded-full" />
        <div className="skeleton mt-5 h-8 w-64 max-w-full" />
        <div className="skeleton mt-3 h-4 w-full max-w-lg" />
        <div className="skeleton mt-3 h-4 w-2/3 max-w-md" />
        <div className="skeleton mt-6 h-14 w-72 max-w-full rounded-2xl" />
      </div>

      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="skeleton h-6 w-40" />
        <div className="mt-5 space-y-5">
          {[0, 1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-start gap-4">
              <div className="skeleton h-8 w-8 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-3 w-full max-w-sm" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <div className="skeleton h-6 w-44" />
          <div className="mt-4 space-y-4">
            {[0, 1].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <div className="skeleton h-16 w-14 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-40" />
                  <div className="skeleton h-3 w-24" />
                </div>
                <div className="skeleton h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <div className="skeleton h-6 w-36" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-8 w-full" />
          <div className="skeleton h-4 w-full" />
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="skeleton h-6 w-40" />
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-4 w-40" />
            <div className="skeleton h-4 w-32" />
          </div>
          <div className="space-y-2">
            <div className="skeleton h-3 w-28" />
            <div className="skeleton h-4 w-48" />
            <div className="skeleton h-4 w-36" />
          </div>
        </div>
      </div>
    </div>
  );
}
