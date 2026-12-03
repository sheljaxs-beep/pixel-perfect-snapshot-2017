import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, LoaderCircle } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/admin/Fields';
import { Wordmark } from '@/components/site/Logo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { setupPasswordSchema } from '@/lib/admin-invitations';
import { acceptManagerInvitation, getMyManagerInvitation } from '@/lib/admin-invitations.functions';

export const Route = createFileRoute('/accept-invitation')({
  head: () => ({ meta: [
    { title: 'Accept Manager Invitation | STEILZA' }, { name: 'description', content: 'Set your password and accept your STEILZA store manager invitation.' },
    { property: 'og:title', content: 'Accept Manager Invitation | STEILZA' }, { property: 'og:description', content: 'Secure account setup for invited STEILZA managers.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }), component: AcceptInvitationPage,
});

function AcceptInvitationPage() {
  const { user, loading } = useAuth(); const check = useServerFn(getMyManagerInvitation); const accept = useServerFn(acceptManagerInvitation);
  const client = useQueryClient(); const navigate = useNavigate();
  const [managerName, setManagerName] = useState(''); const [valid, setValid] = useState(false); const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState(''); const [confirmation, setConfirmation] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (loading) return;
    if (!user) { setChecking(false); setError('Open the invitation link from your email to continue.'); return; }
    let active = true;
    void check().then(result => { if (active) { setManagerName(result.name); setValid(true); setError(''); } })
      .catch(err => { if (active) { setValid(false); setError(err instanceof Error ? err.message : 'Unable to check this invitation.'); } })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [user, loading, check]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    const parsed = setupPasswordSchema.safeParse({ password, confirmation });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your password.'); return; }
    setBusy(true);
    try {
      await check();
      const update = await supabase.auth.updateUser({ password: parsed.data.password });
      if (update.error) throw update.error;
      await accept(); setPassword(''); setConfirmation('');
      await client.invalidateQueries({ queryKey: ['admin'] }); await navigate({ to: '/admin' });
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to accept the invitation.'); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen bg-background"><header className="bg-navy px-6 py-6"><Wordmark /></header>
    <main className="mx-auto max-w-md px-6 py-16 sm:py-24"><KeyRound className="mb-6 size-8 text-gold" strokeWidth={1.3} />
      <p className="eyebrow text-gold">STEILZA · Manager invitation</p><h1 className="mt-4 font-display text-4xl">Your store workspace</h1>
      {checking ? <p role="status" className="mt-6 text-sm text-muted-foreground">Checking your invitation…</p> : valid && <p className="mt-4 text-sm text-muted-foreground">Welcome, {managerName}. Choose your password to join the store.</p>}
      {error && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}
      {valid && <form onSubmit={submit} className="mt-8 space-y-5"><Field label="New password"><Input required type="password" minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></Field><Field label="Confirm password"><Input required type="password" minLength={8} autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} /></Field><Button disabled={busy} className="w-full">{busy && <LoaderCircle className="animate-spin" />}Accept invitation</Button></form>}
      <Button asChild variant="link" className="mt-6"><Link to="/auth">Back to sign in</Link></Button>
    </main></div>;
}