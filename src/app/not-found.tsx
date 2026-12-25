import type { Metadata } from "next";
import { Logo } from "@/components/layout/logo";
import { NotFoundContent } from "@/components/ui/not-found-content";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-sand-light">
      <header className="border-b border-line/80 bg-sand-light/90">
        <div className="container-page flex h-16 items-center justify-between lg:h-[72px]">
          <Logo />
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-ink-soft">
            Page not found
          </span>
        </div>
      </header>
      <main className="flex flex-1 items-stretch">
        <NotFoundContent />
      </main>
      <footer className="border-t border-line py-5 text-center text-xs text-ink-soft">
        © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
      </footer>
    </div>
  );
}
