import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { editableTables, fulfillmentSchema, mutationSchema, validateRecord } from "./admin-schema";
import { validateSiteContent } from './site-content';

export const getWebsiteContent = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Administrator access required');
  const result = await context.supabase.from('website_content').select('*').order('slug');
  if (result.error) throw new Error('Unable to load website content');
  return result.data;
});

export const saveWebsiteContent = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(value => z.object({ slug: z.string(), status: z.enum(['draft','published']), data: z.record(z.unknown()) }).parse(value))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error || !role.data) throw new Error('Administrator access required');
    const clean = validateSiteContent(data.slug, data.data);
    const result = await context.supabase.from('website_content').upsert({ slug:data.slug,status:data.status,data:JSON.parse(JSON.stringify(clean)),updated_at:new Date().toISOString() }, { onConflict:'slug' }).select().single();
    if (result.error) throw new Error('Unable to save website content');
    return result.data;
  });

export const checkAdmin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error) throw new Error("Unable to check administrator access");
  return { isAdmin: data === true, userId: context.userId, email: String(context.claims['email'] ?? "") };
});

export const getAdminRecords = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ table: z.enum([...editableTables, "profiles", "inventory_movements", "order_history"]), page: z.number().int().min(0).default(0), search: z.string().max(150).default(""), status: z.string().max(50).default("") }).parse(value))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Forbidden: administrator access required");
    const search = data.search.replace(/[^a-zA-Z0-9 @._-]/g, "").trim();
    // Keep tables without catalogue status columns in a separate builder.
    if (data.table === "profiles" || data.table === "inventory_movements" || data.table === "order_history") {
      let query = context.supabase.from(data.table).select("*", { count: "exact" });
      if (search && data.table === "profiles") query = query.or(`display_name.ilike.%${search}%,email.ilike.%${search}%`);
      const result = await query.order("created_at", { ascending: false }).range(data.page * 50, data.page * 50 + 49);
      if (result.error) throw new Error(result.error.message);
      return { rows: result.data, count: result.count ?? 0 };
    }
    let query = context.supabase.from(data.table).select("*", { count: "exact" });
    if (search) query = query.or(`slug.ilike.%${search}%,data->>name.ilike.%${search}%,data->>customerName.ilike.%${search}%,data->>email.ilike.%${search}%,data->>trackingNumber.ilike.%${search}%`);
    // orderStatus is JSON text, not the catalogue publication status column.
    if (data.status && data.table === "orders") query = query.filter("data->>orderStatus", "eq", data.status);
    else if (data.status) query = query.eq("status", data.status);
    const result = await query.order("created_at", { ascending: false }).range(data.page * 50, data.page * 50 + 49);
    if (result.error) throw new Error(result.error.message);
    return { rows: result.data, count: result.count ?? 0 };
  });

export const getAdminSummary = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.rpc("admin_summary");
  if (result.error) throw new Error(result.error.message);
  return result.data;
});

export const saveAdminRecord = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((value) => mutationSchema.parse(value))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Forbidden: administrator access required");
    if (data.table === "orders") throw new Error("Use the order fulfillment workflow to update orders");
    const clean = validateRecord(data.table, data.data);
    if (data.table === "products" && data.status === "published" && data.data['isDemo'] === true) throw new Error("Demo products cannot be published as real inventory");
    const record = { slug: data.slug, status: data.status, data: JSON.parse(JSON.stringify(clean)), updated_at: new Date().toISOString() };
    const result = data.id ? await context.supabase.from(data.table).update(record).eq("id", data.id).select().single() : await context.supabase.from(data.table).insert(record).select().single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const updateOrderFulfillment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => fulfillmentSchema.parse(value)).handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("update_order_fulfillment", { _order_id: data.id, _status: data.orderStatus, _courier: data.courier, _tracking_number: data.trackingNumber, _expected_updated_at: data.expectedUpdatedAt });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const getAdminOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value)).handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Administrator access required");
    const [order, history] = await Promise.all([
      context.supabase.from("orders").select("*").eq("id", data.id).single(),
      context.supabase.from("order_history").select("*").eq("order_id", data.id).order("created_at", { ascending: false }),
    ]);
    if (order.error) throw new Error("Order not found");
    if (history.error) throw new Error("Unable to read order history");
    return { order: order.data, history: history.data };
  });

export const getAdminReport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ from: z.string().datetime(), to: z.string().datetime() }).parse(value))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Administrator access required");
    const orders = [];
    for (let page = 0; ; page++) {
      const result = await context.supabase.from("orders").select("id,slug,data,created_at,updated_at,status").gte("created_at", data.from).lte("created_at", data.to).order("created_at", { ascending: false }).range(page * 500, page * 500 + 499);
      if (result.error) throw new Error("Unable to read sales report");
      orders.push(...result.data);
      if (result.data.length < 500) break;
    }
    return orders;
  });

export const deleteAdminRecord = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ table: z.enum(editableTables), id: z.string().uuid() }).parse(value))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Forbidden: administrator access required");
    if (data.table === "orders") throw new Error("Order history cannot be deleted");
    const result = await context.supabase.from(data.table).delete().eq("id", data.id);
    if (result.error) throw new Error(result.error.message);
    return { success: true };
  });