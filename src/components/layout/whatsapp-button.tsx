import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppButton() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_-10px_rgb(37_211_102/0.8)] ring-4 ring-white/70 transition-transform duration-200 hover:scale-105 hover:bg-whatsapp-dark sm:bottom-6 sm:right-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 animate-ping-soft rounded-full bg-whatsapp/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-full mr-3 hidden translate-x-1 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-card transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:block"
      >
        Chat with us
      </span>
      <MessageCircle aria-hidden="true" className="relative h-7 w-7" />
    </a>
  );
}
