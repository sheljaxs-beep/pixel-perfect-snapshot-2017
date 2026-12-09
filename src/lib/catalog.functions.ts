import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { products, categories, collections, siteSettings, type Product, type Category, type Collection } from "./catalog";
import { mergeSiteSettings } from './site-content';

export const getStoreCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error("Store connection is unavailable");
  const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  } } });
  const [p, c, col, content] = await Promise.all([
    client.from("products").select("slug,data").eq("status", "published"), client.from("categories").select("slug,data").eq("status", "published"),
    client.from("collections").select("slug,data").eq("status", "published"), client.from("website_content").select("slug,data").eq("status", "published"),
  ]);
  if (p.error || c.error || col.error || content.error) throw new Error("Unable to load the store catalogue");
  const managed = content.data.some((row) => row.slug === "catalog-mode" && (row.data as Record<string,unknown>)['enabled'] !== false);
  const contentMap = Object.fromEntries(content.data.map((row) => [row.slug, row.data as Record<string, string | number | boolean | null>]));
  const map = <T,>(rows: { slug: string; data: unknown }[]) => rows.map((row) => ({ ...row.data as object, slug: row.slug }) as T);
  const sort = <T,>(items: T[]) => items.sort((a,b)=>Number((a as Record<string,unknown>)['sortOrder'] ?? 0)-Number((b as Record<string,unknown>)['sortOrder'] ?? 0));
  const result = { products: managed ? map<Product>(p.data) : products, categories: managed ? sort(map<Category>(c.data)) : categories, collections: managed ? sort(map<Collection>(col.data)) : collections, siteSettings: mergeSiteSettings(contentMap['site-settings']), content: contentMap, managed };
  // Only references from published, publicly readable records can receive a display URL.
  const references = new Set<string>();
  for (const item of result.products) for (const image of item.images ?? []) if (image.startsWith("storage:")) references.add(image.slice(8));
  for (const item of [...result.categories, ...result.collections]) if (item.image?.startsWith("storage:")) references.add(item.image.slice(8));
  for (const data of Object.values(result.content)) for (const value of Object.values(data)) if (typeof value === 'string' && value.startsWith('storage:')) references.add(value.slice(8));
  if (references.size) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await supabaseAdmin.storage.from("store-media").createSignedUrls([...references], 3600);
    const urls = new Map((signed.data ?? []).map((item) => [item.path, item.signedUrl]));
    const resolve = (image: string) => image.startsWith("storage:") ? urls.get(image.slice(8)) ?? "" : image;
    result.products = result.products.map((item) => ({ ...item, images: item.images.map(resolve) }));
    result.categories = result.categories.map((item) => ({ ...item, image: resolve(item.image) }));
    result.collections = result.collections.map((item) => ({ ...item, image: resolve(item.image) }));
    for (const data of Object.values(result.content)) for (const [key,value] of Object.entries(data)) if (typeof value === 'string' && value.startsWith('storage:')) data[key] = resolve(value);
  }
  return result;
});