import { connection } from "next/server";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { requireAdmin } from "@/lib/auth/admin";

function AdminLoading() {
  return (
    <div className="min-h-screen bg-sand-light">
      <div className="h-16 border-b border-line bg-white" />
      <div className="container-page py-8 sm:py-10">
        <div className="skeleton h-8 w-48" />
        <div className="mt-3 skeleton h-4 w-72" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="skeleton h-36" />
          <div className="skeleton h-36" />
          <div className="skeleton h-36" />
        </div>
      </div>
    </div>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-sand-light">
      <a href="#admin-main" className="skip-link">
        Skip to content
      </a>
      <AdminHeader email={admin.email} />
      <main id="admin-main" className="container-page py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
