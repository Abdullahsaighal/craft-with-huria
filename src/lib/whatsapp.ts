import { siteConfig } from "@/config/site";

export function getWhatsAppUrl(message?: string): string {
  const text =
    message ??
    `Hello ${siteConfig.name}, I would like to know more about your products.`;
  return `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(text)}`;
}
