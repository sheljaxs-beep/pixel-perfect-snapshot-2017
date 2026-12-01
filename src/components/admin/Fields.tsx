import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ReactNode } from 'react';
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="grid min-w-0 gap-2 text-sm font-medium">{label}{children}</label>; }
export function TextField({ label, value, onChange, type = 'text', required = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) { return <Field label={label}><Input type={type} value={value} required={required} onChange={e => onChange(e.target.value)} /></Field>; }
export function AreaField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) { return <Field label={label}><Textarea value={value} rows={4} onChange={e => onChange(e.target.value)} /></Field>; }
export function Choice({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) { return <Field label={label}><Select value={value} onValueChange={onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{options.map(o => <SelectItem key={o} value={o}>{o.replaceAll('_', ' ')}</SelectItem>)}</SelectContent></Select></Field>; }
export function Status({ value }: { value: string }) { return <span className="inline-flex rounded-sm border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-primary">{value}</span>; }
