import { describe, expect, it } from "vitest";
import { canReviewOrder, shippingSchema, type ShippingDetails } from "@/lib/checkout";

const shipping: ShippingDetails = { fullName: "Test Shopper", email: "shopper@example.com", phone: "9876543210", address: "12 Garden Road", apartment: "", city: "Mumbai", state: "Maharashtra", pincode: "400001" };

describe("checkout review", () => {
  it("requires valid shipping details before order review", () => {
    expect(canReviewOrder({ ...shipping, address: "" }, "standard", 1)).toBe(false);
    expect(canReviewOrder(shipping, "standard", 1)).toBe(true);
  });
  it("requires a delivery option before order review", () => {
    expect(canReviewOrder(shipping, "", 1)).toBe(false);
    expect(canReviewOrder(shipping, "express", 1)).toBe(true);
  });
  it("cannot review an empty bag", () => {
    expect(canReviewOrder(shipping, "standard", 0)).toBe(false);
  });
  it("validates the Indian PIN code and mobile number", () => {
    expect(shippingSchema.safeParse({ ...shipping, pincode: "123" }).success).toBe(false);
    expect(shippingSchema.safeParse({ ...shipping, phone: "123" }).success).toBe(false);
  });
});