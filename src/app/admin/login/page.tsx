import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

function SetupNotice() {
  return (
    <div className="mt-8 rounded-2xl border border-accent/25 bg-accent-soft px-5 py-4 text-sm text-ink">
      <p className="flex items-start gap-2 font-semibold">
        <TriangleAlert
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark"
        />
        Supabase is not connected yet
      </p>
      <p className="mt-2 leading-relaxed text-ink-soft">
        Add these values to <code className="rounded bg-white/70 px-1.5 py-0.5 text-xs">.env.local</code>{" "}
        and restart the dev server:
      </p>
      <ul className="mt-2 space-y-1 text-xs text-ink-soft">
        <li>
          <code className="rounded bg-white/70 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>
        </li>
        <li>
          <code className="rounded bg-white/70 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
        </li>
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Full instructions are in{" "}
        <span className="font-semibold text-ink">SUPABASE_SETUP.md</span>.
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-sand-light px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-soft opacity-80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-soft opacity-80 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        <div className="rounded-3xl border border-line bg-white p-7 shadow-soft sm:p-9">
          <div className="flex justify-center">
            <Logo />
          </div>

          <div className="mt-6 text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
              Admin Panel
            </p>
            <h1 className="mt-4 font-display text-3xl text-ink">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Sign in with your admin account to manage products, orders and
              reviews.
            </p>
          </div>

          {isSupabaseConfigured ? <LoginForm /> : <SetupNotice />}
        </div>

        <p className="mt-6 text-center text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-ink-soft transition-colors hover:text-brand"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
