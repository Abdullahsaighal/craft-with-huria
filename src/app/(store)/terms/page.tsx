import type { Metadata } from "next";
import {
  LegalArticle,
  type LegalSectionData,
} from "@/components/pages/legal-article";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description: `The terms and conditions for shopping with ${siteConfig.name}, including orders, payments, delivery, returns and reviews.`,
  path: "/terms",
});

const sections: LegalSectionData[] = [
  {
    title: "About these terms",
    paragraphs: [
      `These Terms of Service govern your use of the ${siteConfig.name} website and your purchases from us. By using our website or placing an order, you agree to these terms. If you do not agree, please do not use the store.`,
    ],
  },
  {
    title: "Products and pricing",
    bullets: [
      "All prices are shown in Pakistani Rupees (PKR) and may change without notice.",
      "Product photos and descriptions are provided as accurately as possible, but colours may look slightly different depending on your screen, and hand-finished items may vary slightly.",
      "Stock levels are shown on each product page but are not guaranteed until your order is confirmed.",
      "We may correct pricing or description errors and may cancel or adjust an order affected by an obvious error, contacting you first where possible.",
    ],
  },
  {
    title: "Placing an order",
    paragraphs: [
      "Adding items to your cart and completing checkout is an offer to buy. We confirm your order on WhatsApp or by email. We may refuse or cancel an order where an item is unavailable, where there is a pricing or description error, or where we suspect fraud or misuse. If we cancel a paid order, we will refund any amount received.",
    ],
  },
  {
    title: "Coupons and promotions",
    bullets: [
      "Coupons are valid only when active, within their stated dates and while usage limits last.",
      "Minimum order values apply to the order subtotal before discounts and delivery charges.",
      "Only one coupon can be used per order unless we state otherwise, and coupons cannot be exchanged for cash.",
      "We may withdraw or amend a promotion at any time and may refuse misuse of coupon codes.",
    ],
  },
  {
    title: "Payment",
    paragraphs: [
      "Every order requires a 50% advance payment of the order total to confirm it. We accept advance payment via Easypaisa, JazzCash or bank transfer; our team shares the payment details on WhatsApp after you place your order. Send your payment receipt on WhatsApp with your order number. Your order is confirmed once the advance is received.",
      "The remaining 50% balance is paid on delivery for Cash on Delivery orders, or by bank transfer. For bank transfer orders, your order remains pending until we verify your payment. Please do not send payment to any account other than the payment details we provide directly on WhatsApp.",
    ],
  },
  {
    title: "Delivery",
    bullets: [
      "Delivery timelines are estimates, not guarantees. Couriers can be delayed by weather, holidays, remote locations or events outside our control.",
      "Delivery charges and any free-delivery threshold are shown on the website and confirmed at checkout.",
      "Risk in the goods passes to you on delivery. Please check your parcel when it arrives and report damage or incorrect items promptly.",
      "If an order cannot be delivered because of an incorrect address or repeated failed delivery attempts, additional charges may apply or the order may be returned to us.",
    ],
  },
  {
    title: "Returns, exchanges and cancellations",
    paragraphs: [
      `Our Returns & Exchanges Policy forms part of these terms. You may request a return or exchange within ${siteConfig.returnWindowDays} days of delivery in accordance with that policy. You can cancel an order before it is dispatched by messaging us on WhatsApp with your order number.`,
    ],
  },
  {
    title: "Reviews and user content",
    bullets: [
      "Reviews must be honest, your own experience and respectful. Do not include personal information about others, unlawful content or spam.",
      "Reviews are published only after approval. We may approve, decline or remove any review that does not follow these terms.",
      "By submitting a review, you give us permission to display its text and the name you provide on our website.",
    ],
  },
  {
    title: "Intellectual property",
    paragraphs: [
      `All content on this website — including the ${siteConfig.name} name, logo, text, product photography and layout — belongs to us or our licensors and is protected by applicable law. You may not copy, reproduce or use it commercially without our written permission.`,
    ],
  },
  {
    title: "Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, we are not liable for indirect or consequential loss, or for loss arising from events outside our reasonable control. Nothing in these terms excludes or limits rights you have under mandatory consumer protection laws of Pakistan, or our liability for things that cannot lawfully be excluded.",
    ],
  },
  {
    title: "Governing law",
    paragraphs: [
      "These terms are governed by the laws of Pakistan. If there is a dispute, please contact us first so we can try to resolve it in good faith. Any unresolved dispute will be subject to the competent courts at Lahore, Punjab, Pakistan.",
    ],
  },
  {
    title: "Changes to these terms",
    paragraphs: [
      "We may update these terms from time to time. The version published on this page at the time of your order applies to that order.",
    ],
  },
  {
    title: "Contact us",
    paragraphs: [
      `Questions about these terms? Message us on WhatsApp at ${siteConfig.whatsapp.display}, email ${siteConfig.contact.email} or use our Contact page.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        description="The ground rules for ordering from us, from pricing and payment to delivery and returns."
        breadcrumb="Terms of Service"
        path="/terms"
      />
      <LegalArticle
        updatedAt={siteConfig.legalUpdatedAt}
        intro={`Please read these terms carefully before placing an order with ${siteConfig.name}.`}
        sections={sections}
      />
    </>
  );
}
