import { describe, expect, it } from "vitest";
import { emptyFilters, filterAndSort, products } from "@/lib/catalog";
import { clampQty } from "@/lib/store";

describe("cart quantity limits", () => {
  it("never allows more than the stock on hand", () => {
    expect(clampQty(5, 2)).toBe(2);
  });
  it("never goes below one", () => {
    expect(clampQty(0, 8)).toBe(1);
  });
});

describe("shop filters", () => {
  it("'In stock only' hides sold-out pieces", () => {
    const list = filterAndSort(products, { ...emptyFilters, inStockOnly: true }, "featured");
    expect(list.some((p) => p.stock <= 0)).toBe(false);
  });
  it("price low to high uses the sale price when there is one", () => {
    const list = filterAndSort(products, emptyFilters, "price-asc");
    expect(list[0]?.slug).toBe("floral-essence-ring"); // ₹1,290
    expect(list[1]?.slug).toBe("golden-petal-resin-ring"); // ₹1,490 sale
  });
});
