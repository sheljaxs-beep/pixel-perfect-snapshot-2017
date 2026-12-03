import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { LayoutDashboard, Package, Layers, Tags, Truck, Boxes, Users, Paintbrush, TicketPercent, Star, Image, ChartNoAxesCombined, FileText, Bell, Settings, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/site/Logo';
import { adminSections, sectionLabels } from '@/lib/admin-schema';
import { useAuth, signOut } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
const icons = [Package, Tags, Layers, Truck, Boxes, Users, Paintbrush, TicketPercent, Star, Image, ChartNoAxesCombined, FileText, Bell, Settings];
export function AdminShell() {
 const [open, setOpen] = useState(false); const { user } = useAuth(); const navigate = useNavigate(); const client = useQueryClient(); const path = useRouterState({ select: s => s.location.pathname });
 async function logout() { try { await signOut(client); await navigate({ to: '/auth', replace: true }); } catch { toast.error('Unable to sign out. Please try again.'); } }
 return <div className="min-h-screen bg-background lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
   {open && <Button aria-label="Close navigation overlay" variant="ghost" className="fixed inset-0 z-40 h-full w-full bg-primary/40 lg:hidden" onClick={() => setOpen(false)} />}
   <aside className={cn('fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-navy-line bg-navy text-on-navy transition-transform lg:sticky lg:top-0 lg:h-screen', open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
    <div className="flex items-center justify-between border-b border-navy-line px-6 py-6"><Wordmark /><Button aria-label="Close navigation" variant="icon" size="icon" className="lg:hidden" onClick={() => setOpen(false)}><X /></Button></div>
    <p className="eyebrow px-6 pt-6 text-gold">Store workspace</p>
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
     <Button asChild variant="ghost" className={cn('w-full justify-start text-on-navy-muted hover:bg-navy-deep hover:text-gold', path === '/admin' && 'bg-navy-deep text-gold')}><Link to="/admin" onClick={() => setOpen(false)}><LayoutDashboard /> Dashboard</Link></Button>
     <Button asChild variant="ghost" className={cn('w-full justify-start text-on-navy-muted hover:bg-navy-deep hover:text-gold', path === '/admin/managers' && 'bg-navy-deep text-gold')}><Link to="/admin/managers" onClick={() => setOpen(false)}><Users />Store managers</Link></Button>
     {adminSections.map((section, i) => { const Icon = icons[i] ?? Package; return <Button key={section} asChild variant="ghost" className={cn('w-full justify-start text-on-navy-muted hover:bg-navy-deep hover:text-gold', path.startsWith('/admin/' + section) && 'bg-navy-deep text-gold')}><Link to="/admin/$section" params={{ section }} onClick={() => setOpen(false)}><Icon />{sectionLabels[section]}</Link></Button>; })}
    </nav>
    <div className="border-t border-navy-line p-3"><Button asChild variant="icon" className="w-full justify-start"><Link to="/"><ExternalLink /> View storefront</Link></Button><Button variant="icon" className="w-full justify-start" onClick={logout}><LogOut /> Sign out</Button></div>
   </aside>
   <div className="min-w-0"><header className="flex min-h-20 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-8"><div className="flex items-center gap-3"><Button variant="ghost" size="icon" aria-label="Open admin navigation" className="lg:hidden" onClick={() => setOpen(true)}><Menu /></Button><span className="text-sm font-medium">STEILZA Administration</span></div><span className="max-w-48 truncate text-xs text-muted-foreground">{user?.email}</span></header><main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10"><Outlet /></main></div>
 </div>;
}
