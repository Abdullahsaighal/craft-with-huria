import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string;
  title: string;
  description: string;
  items: FaqItem[];
}

export interface FaqSettings {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

export function buildFaqCategories({
  deliveryFee,
  freeDeliveryThreshold,
}: FaqSettings): FaqCategory[] {
  const freeOnAll = freeDeliveryThreshold <= 0 || deliveryFee <= 0;
  const freeDeliveryLine = freeOnAll
    ? "Delivery is free on all orders."
    : `Delivery is a flat ${formatPrice(deliveryFee)} per order, and it is free when your order subtotal is ${formatPrice(freeDeliveryThreshold)} or more.`;

  return [
  {
    id: "ordering-payments",
    title: "Ordering & payments",
    description: "Placing an order, payment options and coupons.",
    items: [
      {
        question: "How do I place an order?",
        answer:
          "Browse the shop, add what you love to your cart and head to checkout. Checkout works as a guest — we only ask for the details needed to deliver your order: your name, phone number, delivery address and (optionally) your email. A 50% advance payment is required to confirm every order, with the rest paid on delivery or by bank transfer.",
      },
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept a 50% advance payment via Easypaisa, JazzCash or bank transfer — our team shares the payment details on WhatsApp after you place your order. The remaining 50% is paid in cash on delivery (COD) or by bank transfer. Send your advance payment receipt on WhatsApp with your order number so we can confirm it quickly.",
      },
      {
        question: "How much advance payment do I need to pay?",
        answer:
          "Every order requires a 50% advance of the order total to confirm it. The remaining 50% is due on delivery for Cash on Delivery orders, or by bank transfer. Your checkout, order confirmation and Track Order pages show the exact advance amount in PKR. Our team shares Easypaisa, JazzCash or bank transfer details on WhatsApp, and we confirm your order once the advance is received.",
      },
      {
        question: "Is Cash on Delivery available everywhere?",
        answer:
          "COD is available for orders delivered across Pakistan wherever our courier partners provide coverage. A 50% advance payment is required first to confirm your COD order, and the remaining 50% is paid in cash when the parcel arrives. If COD is not possible for a remote address, our team will contact you before dispatch to arrange an alternative.",
      },
      {
        question: "How do I use a coupon code?",
        answer:
          "Enter your code in the coupon box on the checkout page and apply it before placing your order. A coupon must be active, within its validity dates, and meet any minimum order or usage limit. Only one coupon can be used per order and coupons cannot be exchanged for cash.",
      },
      {
        question: "How will I know my order went through?",
        answer:
          "After placing your order you will see a confirmation screen with your order number, and we will also confirm the details with you on WhatsApp. Keep your order number handy — you can use it to track your order at any time.",
      },
      {
        question: "Can I cancel or change my order?",
        answer:
          "Message us on WhatsApp as soon as possible with your order number. We can usually change or cancel an order before it has been packed and handed to the courier. Once it has been dispatched, our Returns Policy applies.",
      },
    ],
  },
  {
    id: "delivery-tracking",
    title: "Delivery & tracking",
    description: "Charges, timelines and following your parcel.",
    items: [
      {
        question: "Where do you deliver?",
        answer: `We deliver to homes across Pakistan. Major cities are usually served within ${siteConfig.deliveryEstimates.standard}, while smaller towns and remote areas can take ${siteConfig.deliveryEstimates.remote}.`,
      },
      {
        question: "How much is delivery?",
        answer: `${freeDeliveryLine} The exact delivery fee for your cart is always shown on the checkout page before you place your order.`,
      },
      {
        question: "How can I track my order?",
        answer:
          "Visit the Track Order page and enter your order number along with the phone number or email you used at checkout. You will see the latest status of your order, the advance and remaining payment amounts, and the next steps.",
      },
      {
        question: "Do you deliver to remote areas?",
        answer:
          "Yes, we deliver to smaller towns and remote areas too, but please allow a little extra time. Our courier will call the phone number you gave us before attempting delivery.",
      },
      {
        question: "What if I miss the delivery call?",
        answer:
          "Our courier will usually try again or leave a message. Contact us on WhatsApp with your order number and we will reschedule the delivery for you.",
      },
      {
        question: "Are delays possible?",
        answer:
          "Occasional delays can happen during sales, public holidays, bad weather or courier disruptions. If anything unusual happens with your parcel, we will keep you updated on WhatsApp.",
      },
    ],
  },
  {
    id: "returns-exchanges",
    title: "Returns & exchanges",
    description: "Change of mind, faulty items and refunds.",
    items: [
      {
        question: "What is your return policy?",
        answer: `We accept returns and exchanges within ${siteConfig.returnWindowDays} days of delivery, provided the item is unused, unwashed and in its original packaging. If an item arrives damaged or is not what you ordered, let us know within 48 hours with photos and we will make it right.`,
      },
      {
        question: "Which items cannot be returned?",
        answer:
          "For hygiene and safety reasons, used or opened items (for example burnt candles, opened chocolates or food items, and used bouquets) cannot be returned unless they arrived faulty or damaged. Items that have been used, washed, assembled incorrectly or damaged after delivery are also not eligible.",
      },
      {
        question: "How do I start a return or exchange?",
        answer:
          "Message us on WhatsApp with your order number, the item you want to return or exchange and a short note about why. Our team will confirm whether your item is eligible and guide you through the next steps, including where to send it.",
      },
      {
        question: "Who pays for return delivery?",
        answer:
          "If the item is faulty, damaged or incorrect, we cover the return delivery. For change-of-mind returns, the cost of sending the item back is the customer's responsibility.",
      },
      {
        question: "How long do refunds take?",
        answer:
          "Once your return reaches us and passes inspection, we will contact you to arrange your refund or exchange. Refunds are usually processed within 7 working days. Cash on Delivery orders are refunded through bank transfer or mobile wallet; bank transfer orders are refunded to the same account.",
      },
      {
        question: "Can I exchange for a different colour or size?",
        answer:
          "Yes, subject to stock availability. Tell us which option you would prefer when you contact us and we will confirm availability and any price difference.",
      },
    ],
  },
  {
    id: "products-care",
    title: "Products & care",
    description: "Colours, customisation, stock and caring for your gifts.",
    items: [
      {
        question: "Can I customise the gifts?",
        answer:
          "Yes! Most of our hampers, bouquets and hanger sets can be personalised with names, messages, colours and themes. Message us on WhatsApp with your idea and we will confirm what is possible before you order.",
      },
      {
        question: "Are the product colours accurate?",
        answer:
          "We photograph our gifts as accurately as possible, but screens and lighting can make colours look slightly different. Because every piece is handmade, small variations are part of its character.",
      },
      {
        question: "How do I know if an item is in stock?",
        answer:
          "The product page shows the current stock status. If something is out of stock and you would like to know when it returns, message us on WhatsApp with the product name and we will keep you posted.",
      },
      {
        question: "How do I choose a colour or option?",
        answer:
          "Where a product has options, choose your preferred colour on the product page before adding it to your cart. Please double-check your selection — customisation notes are listed in the product description. If you need help, message us on WhatsApp before ordering.",
      },
      {
        question: "How should I care for my gift?",
        answer:
          "Follow any care labels on the item and keep handmade bouquets, hampers and decorations away from direct sunlight and moisture. Chocolates are best stored in a cool, dry place and enjoyed fresh.",
      },
    ],
  },
  {
    id: "reviews-contact",
    title: "Reviews & contact",
    description: "Leaving feedback and reaching our team.",
    items: [
      {
        question: "How do reviews work?",
        answer:
          "You can leave a review on any product page. We read every review and publish it once it has been approved, so it may take a little time before yours appears. We never publish your email address.",
      },
      {
        question: "How can I contact you?",
        answer: `Message us on WhatsApp at ${siteConfig.whatsapp.display}, call ${siteConfig.contact.phone} or email ${siteConfig.contact.email}. Our team is available ${siteConfig.contact.hours}.`,
      },
      {
        question: "Where are you located?",
        answer: `Our team is based in ${siteConfig.contact.address}. We are an online-first store and deliver across Pakistan.`,
      },
    ],
  },
  ];
}

export function getAllFaqItems(categories: FaqCategory[]): FaqItem[] {
  return categories.flatMap((category) => category.items);
}
