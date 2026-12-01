import { useState } from 'react';
import { Upload, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
export function MediaUpload({ onUploaded }: { onUploaded: (reference: string, file: File) => void }) {
 const [busy, setBusy] = useState(false);
 return <label className="inline-flex"><Button asChild variant="outline" disabled={busy}><span>{busy ? <LoaderCircle className="animate-spin" /> : <Upload />} Upload file</span></Button><input aria-label="Upload media" type="file" className="sr-only" disabled={busy} accept="image/*,video/mp4,video/webm,.glb,.gltf" onChange={async e => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 20 * 1024 * 1024) { toast.error('Choose a file smaller than 20 MB.'); return; } setBusy(true); try { const path = crypto.randomUUID() + '/' + file.name.replace(/[^a-zA-Z0-9._-]/g, '-'); const { error } = await supabase.storage.from('store-media').upload(path, file, { upsert: false }); if (error) throw error; onUploaded('storage:' + path, file); } catch (error) { toast.error(error instanceof Error ? error.message : 'Upload failed'); } finally { setBusy(false); e.target.value = ''; } }} /></label>;
}
