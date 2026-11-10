import type { CategorySlug } from "@/lib/catalog";

export const categoryNav: { slug: CategorySlug; label: string }[] = [
  { slug: "earrings", label: "Earrings" },
  { slug: "pendants", label: "Pendants" },
  { slug: "necklaces", label: "Necklaces" },
  { slug: "rings", label: "Rings" },
  { slug: "bracelets", label: "Bracelets" },
];

export const helpPages = {
  faqs: "FAQs",
  "shipping-policy": "Shipping Policy",
  "return-policy": "Return Policy",
  "refund-policy": "Refund Policy",
  "privacy-policy": "Privacy Policy",
  terms: "Terms & Conditions",
  "order-tracking": "Order Tracking",
} as const;

export type HelpSlug = keyof typeof helpPages;
