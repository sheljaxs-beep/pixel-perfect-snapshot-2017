import { z } from "zod";

export const adminSections = ["products", "categories", "collections", "orders", "inventory", "customers", "custom_requests", "coupons", "reviews", "media_assets", "analytics", "website_content", "notifications", "settings"] as const;
export type AdminSection = typeof adminSections[number];
export const sectionLabels: Record<AdminSection, string> = { products: "Products", categories: "Categories", collections: "Collections", orders: "Orders", inventory: "Inventory", customers: "Customers", custom_requests: "Custom requests", coupons: "Coupons", reviews: "Reviews", media_assets: "Media library", analytics: "Analytics", website_content: "Website content", notifications: "Notifications", settings: "Settings" };
export const recordStatus = z.enum(["draft", "published", "archived"]);
export const productSchema = z.object({
  name: z.string().trim().min(2).max(150), sku: z.string().trim().min(1).max(50), description: z.string().trim().max(5000),
  price: z.number().min(0).max(10000000), salePrice: z.number().min(0).optional(),
  category: z.enum(["earrings", "pendants", "necklaces", "rings", "bracelets"]), collection: z.string().max(100),
  images: z.array(z.string().min(1).max(2000)).max(20), dimensions: z.string().max(200), material: z.string().max(500), colours: z.array(z.string().max(50)).max(20),
  videos: z.array(z.string().max(2000)).max(20).optional(), model: z.string().max(2000).optional(), weight: z.string().max(200).optional(),
  stock: z.number().int().min(0).max(1000000), isNew: z.boolean(), isBestseller: z.boolean(), isFeatured: z.boolean(), popularity: z.number().min(0), createdAt: z.string(), isDemo: z.boolean(),
}).refine((p) => p.salePrice === undefined || p.salePrice <= p.price, { message: "Sale price cannot exceed regular price", path: ["salePrice"] });
export const orderStatuses = ["Pending", "Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered", "Cancelled", "Returned", "Refunded"] as const;
export const fulfillmentSchema = z.object({ id: z.string().uuid(), orderStatus: z.enum(orderStatuses), courier: z.string().trim().max(150), trackingNumber: z.string().trim().max(150), expectedUpdatedAt: z.string().datetime({ offset: true }) }).strict();
export const editableTables = ["products", "categories", "collections", "orders", "coupons", "custom_requests", "reviews", "website_content", "media_assets", "notifications", "addresses"] as const;
export const mutationSchema = z.object({ table: z.enum(editableTables), id: z.string().uuid().optional(), slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/), status: recordStatus, data: z.record(z.unknown()) });
export function validateRecord(table: string, input: Record<string, unknown>) {
  if (table === "products") return productSchema.parse(input);
  if (table === "categories" || table === "collections") return z.object({ name: z.string().trim().min(2).max(150), image: z.string().max(2000), description: z.string().max(5000).optional(), tagline: z.string().max(300).optional(), sortOrder: z.number().int().min(0).optional() }).passthrough().parse(input);
  if (table === "coupons") return z.object({ code: z.string().trim().min(1).max(50), discountType: z.enum(["percentage", "fixed"]), value: z.number().min(0), minimumOrder: z.number().min(0), usageLimit: z.number().int().min(1), expiresAt: z.string(), active: z.boolean() }).refine((c) => c.discountType !== "percentage" || c.value <= 100, "Percentage must not exceed 100").parse(input);
  if (table === "orders") return z.object({ orderStatus: z.enum(orderStatuses), courier: z.string().max(150), trackingNumber: z.string().max(150) }).passthrough().parse(input);
  return z.record(z.unknown()).parse(input);
}
export const isAdminRoles = (roles: { role: string }[]) => roles.some((row) => row.role === "admin");