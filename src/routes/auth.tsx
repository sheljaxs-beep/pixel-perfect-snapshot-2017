import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { LockKeyhole, ArrowLeft, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/admin/Fields';
import { Wordmark } from '@/components/site/Logo';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { useAuth, signOut } from '@/lib/auth';
import { useQueryClient } from '@tanstack/react-query';
import { checkAdmin } from '@/lib/admin.functions';

export const Route = createFileRoute('/auth')({ head: () => ({ meta: [
  { title: 'Store Admin Sign In | STEILZA' }, { name: 'description', content: 'Secure sign-in for authorised STEILZA store administrators.' },
  { property: 'og:title', content: 'Store Admin Sign In | STEILZA' }, { property: 'og:description', content: 'Secure access to STEILZA store management.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
] }), component: AuthPage });
function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate(); const queryClient = useQueryClient(); const verifyAdmin = useServerFn(checkAdmin);
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState('');
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(''); const [error, setError] = useState('');
  useEffect(() => { if (!user) return; let active = true; void verifyAdmin().then(result => { if (!active) return; if (result.isAdmin) void navigate({ to: '/admin' }); else setError('This account is not authorised to manage the store.'); }).catch(() => { if (active) setError('Unable to verify access. Please try again.'); }); return () => { active = false; }; }, [user, verifyAdmin, navigate]);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'forgot') {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' });
        if (result.error) throw result.error;
        setNotice('If this email has an account, a password reset link will arrive shortly.');
      } else if (mode === 'signup') {
        const result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + '/auth', data: { full_name: name } } });
        if (result.error) throw result.error;
        setNotice('Check your email to confirm your account. Store access is granted only to authorised administrators.'); setPassword('');
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        const access = await verifyAdmin();
        if (!access.isAdmin) setError('This account is not authorised to manage the store.');
        else await navigate({ to: '/admin' });
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Sign-in could not be completed.'); }
    finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setError('');
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin + '/auth' }); if (result.error) throw result.error; }
    catch (err) { setError(err instanceof Error ? err.message : 'Sign-in could not be completed.'); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen bg-background">
    <header className="flex items-center justify-between gap-4 bg-navy px-6 py-6"><Wordmark /><Button asChild variant="icon"><Link to="/"><ArrowLeft /> Storefront</Link></Button></header>
    <main className="mx-auto max-w-md px-6 py-16 sm:py-24">
      <LockKeyhole className="mb-6 size-8 text-gold" strokeWidth={1.3} /><p className="eyebrow text-gold">STEILZA · Store management</p>
      <h1 className="mt-3 font-display text-4xl">{mode === 'forgot' ? 'Reset your password' : mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Authorised administrators only.</p>
      {error && <p role="alert" className="mt-6 rounded-sm border border-destructive/30 p-4 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-6 rounded-sm border border-gold bg-secondary p-4 text-sm">{notice}</p>}
      {user ? <div className="mt-8 space-y-4"><p className="break-all text-sm">Signed in as {user.email}</p><Button variant="outline" onClick={async () => { await signOut(queryClient); setError(''); }}>Sign out</Button><Button className="ml-2" onClick={() => navigate({ to: '/admin' })}>Open dashboard</Button></div> :
      <form onSubmit={submit} className="mt-8 space-y-5">
        {mode === 'signup' && <Field label="Name"><Input required value={name} autoComplete="name" onChange={e => setName(e.target.value)} /></Field>}
        <Field label="Email address"><Input type="email" required value={email} autoComplete="email" onChange={e => setEmail(e.target.value)} /></Field>
        {mode !== 'forgot' && <Field label="Password"><Input type="password" required minLength={8} value={password} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} onChange={e => setPassword(e.target.value)} /></Field>}
        <Button className="w-full" size="lg" disabled={busy || loading}>{busy && <LoaderCircle className="animate-spin" />}{mode === 'forgot' ? 'Send reset link' : mode === 'signup' ? 'Create account' : 'Sign in'}</Button>
        {mode === 'signin' && <><Button type="button" variant="link" className="px-0" onClick={() => { setMode('forgot'); setError(''); setNotice(''); }}>Forgot password?</Button><div className="grid gap-3 border-t border-border pt-5"><Button type="button" variant="outline" disabled={busy} onClick={() => social('google')}>Continue with Google</Button><Button type="button" variant="outline" disabled={busy} onClick={() => social('lovable')}>Sign in with Lovable</Button></div></>}
        <Button type="button" variant="link" className="w-full" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setNotice(''); }}>{mode === 'signin' ? 'Create an account' : 'Back to sign in'}</Button>
      </form>}
    </main>
  </div>;
}
