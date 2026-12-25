import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppButton() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_-10px_rgb(37_211_102/0.8)] ring-4 ring-white/70 transition-transform duration-200 hover:scale-105 hover:bg-whatsapp-dark sm:bottom-6 sm:right-6"
    >
      <MessageCircle aria-hidden="true" className="h-7 w-7" />
    </a>
  );
}
