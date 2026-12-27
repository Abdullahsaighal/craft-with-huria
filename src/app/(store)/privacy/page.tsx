import type { Metadata } from "next";
import {
  LegalArticle,
  type LegalSectionData,
} from "@/components/pages/legal-article";
import { PageHero } from "@/components/ui/page-hero";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses and protects your personal information when you shop with us.`,
  path: "/privacy",
});

const sections: LegalSectionData[] = [
  {
    title: "Who we are",
    paragraphs: [
      `${siteConfig.name} is an online handmade gifts and bouquets store based in ${siteConfig.contact.address}, delivering across ${siteConfig.country}. This Privacy Policy explains what information we collect when you use our website, place an order, submit a review or contact us, and how we look after it.`,
    ],
  },
  {
    title: "Information we collect",
    paragraphs: [
      "You can browse our website and use the cart and wishlist without creating an account. We only collect the information we need to serve you:",
    ],
    bullets: [
      "Order details: your name, phone number, optional email address, delivery address, order notes, the items you order and your chosen payment method.",
      "Review details: the display name, optional email address, star rating and review text you submit on a product page.",
      "Contact details: any information you choose to share when you message or call us, including on WhatsApp.",
      "Device storage: your cart and wishlist are saved in your browser's local storage on your own device so they are still there when you return.",
    ],
  },
  {
    title: "How we use your information",
    bullets: [
      "To process, pack, deliver and track your orders and to contact you about them.",
      "To confirm payments, apply coupons and handle returns, exchanges and refunds.",
      "To review and publish product reviews after approval.",
      "To answer your questions and provide customer support.",
      "To keep our website and records secure, prevent fraud and meet our legal and accounting obligations.",
    ],
  },
  {
    title: "Payments",
    paragraphs: [
      "We do not collect or store card numbers on this website and take no online card payment. Every order requires a 50% advance payment, which you send via Easypaisa, JazzCash or bank transfer using the details our team shares on WhatsApp; the remaining 50% is paid on delivery or by bank transfer. You share your payment receipt with our team on WhatsApp, and we only keep the information needed to confirm and reconcile your payment.",
    ],
  },
  {
    title: "Cookies and local storage",
    paragraphs: [
      "We currently do not use third-party advertising or analytics trackers. We use your browser's local storage to remember your cart and wishlist, and strictly necessary cookies that may be set by our hosting and security infrastructure to run the website reliably. You can clear this data at any time through your browser settings.",
    ],
  },
  {
    title: "Who we share information with",
    paragraphs: [
      "We do not sell your personal information. We share it only with service providers who help us run the store, and only as needed:",
    ],
    bullets: [
      "Courier and delivery partners, so they can deliver your order and contact you about delivery.",
      "Our database and website hosting providers, who store data on our behalf under appropriate safeguards.",
      "Messaging services such as WhatsApp, when you choose to contact us or share a payment receipt.",
      "Authorities or other parties where we are required by law or need to protect our rights and customers.",
    ],
  },
  {
    title: "How long we keep information",
    paragraphs: [
      "We keep order records, invoices and related correspondence for as long as needed to fulfil your order, handle returns and meet legal, tax and accounting requirements. Reviews remain published on our website until we remove them. Contact messages are kept only for as long as needed to help you.",
    ],
  },
  {
    title: "How we protect information",
    paragraphs: [
      "We use reasonable technical and organisational measures to protect your information, including restricting database access to authorised administrators. No method of transmission over the internet or electronic storage is completely secure, so please avoid sharing sensitive financial details in free-text fields.",
    ],
  },
  {
    title: "Your choices and rights",
    paragraphs: [
      `You can ask us to access, correct or delete the personal information we hold about you, or to stop sending you non-essential messages, by contacting us at ${siteConfig.contact.email} or on WhatsApp at ${siteConfig.whatsapp.display}. We may need to keep certain order records for legal or accounting reasons even after a request. You can clear your cart and wishlist yourself at any time by clearing your browser's site data.`,
    ],
  },
  {
    title: "Children's privacy",
    paragraphs: [
      "Our store is intended for adults and is not directed at children under 13. We do not knowingly collect personal information from children. If you believe a child has shared information with us, please contact us and we will delete it.",
    ],
  },
  {
    title: "Changes to this policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time to reflect changes in our store or legal requirements. The latest version will always be available on this page, with the updated date shown at the top.",
    ],
  },
  {
    title: "Contact us",
    paragraphs: [
      `If you have any questions or concerns about this policy or how we handle your information, message us on WhatsApp at ${siteConfig.whatsapp.display}, email ${siteConfig.contact.email} or use our Contact page.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="What information we collect, why we collect it and how you can stay in control."
        breadcrumb="Privacy Policy"
        path="/privacy"
      />
      <LegalArticle
        updatedAt={siteConfig.legalUpdatedAt}
        intro={`This policy applies to ${siteConfig.name} and our website. By using our store, you agree to the practices described here.`}
        sections={sections}
      />
    </>
  );
}
