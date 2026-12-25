import type { Metadata } from "next";
import { Suspense } from "react";
import { TriangleAlert } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/admin-skeleton";
import { AdminPageHeading } from "@/components/admin/page-heading";
import { SettingsForm } from "@/components/admin/settings-form";
import { adminCardClass } from "@/components/admin/form-styles";
import { getAdminSettings } from "@/lib/admin/data";
import { formatAdminDateTime } from "@/lib/admin/format";
import { settingsToFormInput } from "@/lib/admin/validation";

export const metadata: Metadata = {
  title: "Store settings",
};

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const settings = await getAdminSettings();

  return (
    <div>
      <AdminPageHeading
        title="Store settings"
        description="Control the delivery fee charged at checkout and when customers qualify for free delivery."
      />

      <div className="mt-8 max-w-3xl">
        {settings ? (
          <>
            <SettingsForm initialValues={settingsToFormInput(settings)} />
            <p className="mt-4 text-xs text-ink-soft">
              Last updated:{" "}
              {settings.updatedAt
                ? formatAdminDateTime(settings.updatedAt)
                : "Not recorded"}
              . Changes apply to new checkouts immediately; existing orders keep
              the delivery fee they were placed with.
            </p>
          </>
        ) : (
          <div
            role="alert"
            className={`${adminCardClass} border-danger/25 p-5 sm:p-6`}
          >
            <div className="flex items-start gap-3">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 text-danger"
              />
              <div>
                <h2 className="text-base font-semibold text-danger">
                  Store settings row is missing
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  The single row in <code className="rounded bg-sand px-1.5 py-0.5 text-xs">store_settings</code>{" "}
                  (with <code className="rounded bg-sand px-1.5 py-0.5 text-xs">id = true</code>)
                  could not be found, so delivery charges cannot be edited yet.
                  Run the seed file in your Supabase SQL Editor, then refresh
                  this page.
                </p>
                <p className="mt-3 rounded-xl bg-sand-light/70 px-3.5 py-2.5 font-mono text-xs text-ink">
                  supabase/seed.sql
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
