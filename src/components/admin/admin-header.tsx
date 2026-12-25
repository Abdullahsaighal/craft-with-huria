import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { signOutAction } from "@/app/admin/actions";
import { AdminNav } from "./admin-nav";

export function AdminHeader({ email }: { email: string | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
            Admin
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-brand"
          >
            <span className="hidden sm:inline">View store</span>
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
          {email ? (
            <span className="hidden max-w-48 truncate text-sm text-ink-soft lg:inline">
              {email}
            </span>
          ) : null}
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-sm font-medium text-ink transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </div>
      </div>
      <div className="container-page border-t border-line/70">
        <AdminNav />
      </div>
    </header>
  );
}
