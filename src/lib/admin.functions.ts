import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { editableTables, mutationSchema, validateRecord } from "./admin-schema";

export const checkAdmin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error) throw new Error("Unable to check administrator access");
  return { isAdmin: data === true, userId: context.userId, email: String(context.claims['email'] ?? "") };
});

export const getAdminRecords = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ table: z.enum([...editableTables, "profiles", "inventory_movements", "order_history"]), page: z.number().int().min(0).default(0) }).parse(value))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Forbidden: administrator access required");
    const result = await context.supabase.from(data.table).select("*", { count: "exact" }).order("created_at", { ascending: false }).range(data.page * 50, data.page * 50 + 49);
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
    let clean = validateRecord(data.table, data.data);
    if (data.table === "orders") {
      if (!data.id) throw new Error("Orders are created only by verified checkout");
      const existing = await context.supabase.from("orders").select("data").eq("id", data.id).single();
      if (existing.error) throw new Error(existing.error.message);
      clean = { ...existing.data.data as object, orderStatus: data.data['orderStatus'], courier: data.data['courier'], trackingNumber: data.data['trackingNumber'] };
    }
    const record = { slug: data.slug, status: data.status, data: JSON.parse(JSON.stringify(clean)), updated_at: new Date().toISOString() };
    const result = data.id ? await context.supabase.from(data.table).update(record).eq("id", data.id).select().single() : await context.supabase.from(data.table).insert(record).select().single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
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