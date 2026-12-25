export function AdminPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-4 w-20" />
      <div className="mt-3 skeleton h-9 w-56" />
      <div className="mt-3 skeleton h-4 w-80 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
      </div>
      <div className="mt-6 skeleton h-80" />
    </div>
  );
}
