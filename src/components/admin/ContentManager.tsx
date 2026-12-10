import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Save, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { contentSections, type ContentSection } from '@/lib/site-content';
import { getWebsiteContent, saveWebsiteContent } from '@/lib/admin.functions';
import { TextField, AreaField, Field, Status } from './Fields';
import { MediaUpload } from './MediaUpload';

export function ContentManager({ settings = false }: { settings?: boolean }) {
 const fetch = useServerFn(getWebsiteContent);
 const query = useQuery({queryKey:['admin','website-content'],queryFn:()=>fetch()});
 const sections = contentSections.filter(item=>item.group === (settings ? 'Settings' : 'Website'));
 const [selected,setSelected] = useState(sections[0]?.slug ?? 'site-settings');
 const definition = sections.find(item=>item.slug === selected);
 const saved = query.data?.find(row=>row.slug === selected);
 return <>
  <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow text-gold">Store customisation</p><h1 className="mt-2 font-display text-4xl">{settings ? 'Store settings' : 'Website content'}</h1></div><Button asChild variant="outline"><a href="/" target="_blank" rel="noreferrer"><ExternalLink />View store</a></Button></div>
  <div className="mt-8 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]"><nav aria-label="Editable sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">{sections.map(item=><Button key={item.slug} variant={selected===item.slug ? 'default':'ghost'} className="shrink-0 justify-start whitespace-normal text-left" onClick={()=>setSelected(item.slug)}>{item.label}</Button>)}</nav>
  <div className="min-w-0">{query.isPending ? <p role="status">Loading content…</p> : query.isError ? <div role="alert"><p>Unable to load website content.</p><Button variant="outline" onClick={()=>query.refetch()}>Try again</Button></div> : definition && <SectionEditor key={selected+String(saved?.updated_at ?? '')} definition={definition} initial={saved?.data as Record<string,unknown> | undefined} status={saved?.status ?? 'Not saved'} />}</div></div>
 </>;
}
function SectionEditor({definition,initial,status}:{definition:ContentSection;initial:Record<string,unknown>|undefined;status:string}) {
 const [data,setData]=useState<Record<string,unknown>>({...definition.defaults,...initial});
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const save=useServerFn(saveWebsiteContent);const client=useQueryClient();
 const update=(key:string,value:unknown)=>setData(prev=>({...prev,[key]:value}));
 async function submit(status:'draft'|'published') {
  if (status==='draft' && initial && !window.confirm('Saving this section as a draft removes its current published customization. The store will use its original content until you publish again. Continue?')) return;
  if (definition.slug==='catalog-mode' && data['enabled']===true && status==='published' && !window.confirm('Switch to live inventory? Demo products will disappear. Only your published products, categories and collections will be visible.')) return;
  setBusy(true);setError('');try { await save({data:{slug:definition.slug,status,data}});await client.invalidateQueries();toast.success(status==='published'?'Store updated':'Draft saved');}catch(err){setError(err instanceof Error?err.message:'Unable to save');}finally{setBusy(false);}
 }
 return <form onSubmit={e=>{e.preventDefault();void submit('published');}} className="grid gap-5"><div className="flex items-center justify-between gap-3 border-b border-border pb-5"><h2 className="font-display text-3xl">{definition.label}</h2><Status value={status} /></div>
 {definition.fields.map(f=>f.type==='boolean'?<label key={f.key} className="flex items-center gap-3 text-sm"><Checkbox checked={data[f.key]===true} onCheckedChange={v=>update(f.key,v===true)} />{f.label}</label>:f.type==='area'?<AreaField key={f.key} label={f.label} value={String(data[f.key]??'')} onChange={v=>update(f.key,v)} />:f.type==='image'?<Field key={f.key} label={f.label}><TextField label="Image URL or uploaded reference" value={String(data[f.key]??'')} onChange={v=>update(f.key,v)} /><MediaUpload onUploaded={ref=>update(f.key,ref)} /></Field>:<TextField key={f.key} label={f.label} type={f.type==='number'?'number':f.type==='email'?'email':f.type==='url'?'url':'text'} value={String(data[f.key]??'')} onChange={v=>update(f.key,f.type==='number'?Number(v):v)} />)}
 {error && <p role="alert" className="text-destructive">{error}</p>}<div className="flex flex-wrap gap-3 border-t border-border pt-5"><Button variant="outline" type="button" disabled={busy} onClick={()=>submit('draft')}><Save />Save draft</Button><Button type="submit" disabled={busy}><Send />{busy?'Saving…':'Publish changes'}</Button></div>
 </form>;
}