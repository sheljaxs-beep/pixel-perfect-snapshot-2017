import type { AdminSection } from './admin-schema';
export interface AdminRecord { id: string; slug: string; status: string; data: Record<string, unknown>; created_at: string; updated_at: string }
export function record(value: unknown): Record<string, unknown> { return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
export function asAdminRecord(value: unknown): AdminRecord {
  const v = record(value);
  return { id: String(v['id'] ?? ''), slug: String(v['slug'] ?? ''), status: String(v['status'] ?? ''), data: record(v['data']), created_at: String(v['created_at'] ?? ''), updated_at: String(v['updated_at'] ?? '') };
}
export const text = (value: unknown) => value === null || value === undefined ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value);
export const number = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;
export const dateLabel = (value: string) => value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
export const tableFor = (section: AdminSection) => section === 'inventory' ? 'products' : section === 'customers' ? 'profiles' : section === 'settings' ? 'website_content' : section;
export function exportCSV(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const keys = [...new Set(rows.flatMap(Object.keys))];
  const cell = (v: unknown) => '"' + text(v).replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""') + '"';
  const blob = new Blob(['\uFEFF' + [keys.map(cell).join(','), ...rows.map(row => keys.map(key => cell(row[key])).join(','))].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name + '.csv'; a.click(); URL.revokeObjectURL(url);
}
export function fulfillmentPatch(existing: Record<string, unknown>, values: { orderStatus: string; courier: string; trackingNumber: string }) {
  return { ...existing, orderStatus: values.orderStatus, courier: values.courier.trim(), trackingNumber: values.trackingNumber.trim() };
}
