import { z } from "zod";

export const shippingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().regex(/^(?:\+91[ -]?)?[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
  address: z.string().trim().min(5, "Enter your street address"),
  apartment: z.string().trim(),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().trim().min(2, "Enter your state or union territory"),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid six-digit PIN code"),
});

export type ShippingDetails = z.infer<typeof shippingSchema>;

// Preview choices, not promises of service availability or prices.
export const deliveryOptions = [
  { id: "standard", name: "Standard delivery", description: "Regular delivery", charge: null },
  { id: "express", name: "Express delivery", description: "Priority delivery, subject to availability", charge: null },
] as const;

export type DeliveryId = (typeof deliveryOptions)[number]["id"];

export function canReviewOrder(shipping: ShippingDetails, delivery: string, itemCount: number) {
  return shippingSchema.safeParse(shipping).success && deliveryOptions.some((option) => option.id === delivery) && itemCount > 0;
}