import { createFileRoute } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { queryOptions, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { MailPlus, LoaderCircle, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, Status } from '@/components/admin/Fields';
import { getManagerInvitations, inviteStoreManager, revokeManagerInvitation } from '@/lib/admin-invitations.functions';
import { dateLabel } from '@/lib/admin-view';

const invitationsQuery = queryOptions({ queryKey: ['admin', 'invitations'], queryFn: () => getManagerInvitations() });
export const Route = createFileRoute('/_authenticated/admin/managers')({
  loader: ({ context }) => context.queryClient.ensureQueryData(invitationsQuery),
  head: () => ({ meta: [
    { title: 'Store Managers | STEILZA Admin' }, { name: 'description', content: 'Manage authorised STEILZA store manager invitations.' },
    { property: 'og:title', content: 'Store Managers | STEILZA Admin' }, { property: 'og:description', content: 'Secure invitations for STEILZA store management.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }), component: ManagersPage,
});

function ManagersPage() {
  const { data: invitations } = useSuspenseQuery(invitationsQuery);
  const client = useQueryClient(); const send = useServerFn(inviteStoreManager); const revoke = useServerFn(revokeManagerInvitation);
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await send({ data: { name, email, origin: window.location.origin as 'http://localhost:8080' | 'https://id-preview--a964080f-8e08-4377-9162-4ecddd9b3bf6.lovable.app' | 'https://pixel-perfect-snapshot-2017.lovable.app' } });
      setNotice(`Invitation sent to ${email.trim()}.`); setName(''); setEmail('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to send the invitation.'); }
    finally { await client.invalidateQueries(invitationsQuery); setBusy(false); }
  }
  async function cancel(id: string) {
    if (!window.confirm('Revoke this manager invitation?')) return;
    setBusy(true); setError(''); setNotice('');
    try { await revoke({ data: { id } }); setNotice('Invitation revoked.'); await client.invalidateQueries(invitationsQuery); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to revoke the invitation.'); }
    finally { setBusy(false); }
  }
  return <div className="max-w-5xl">
    <p className="eyebrow text-gold">Store access</p><h1 className="mt-3 font-display text-4xl">Store managers</h1>
    <p className="mt-3 max-w-xl text-sm text-muted-foreground">Invite trusted managers with full store-management access. Each manager sets their own password.</p>
    <form onSubmit={submit} className="mt-8 grid gap-5 border-y border-border py-7 sm:grid-cols-2">
      <Field label="Manager name"><Input required maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label="Manager email"><Input required type="email" maxLength={254} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></Field>
      <div className="sm:col-span-2"><Button disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <MailPlus />}Send invitation</Button><p className="mt-3 text-xs text-muted-foreground">Manager invitations expire after seven days. Email links may expire sooner; send a new invitation if needed.</p></div>
    </form>
    {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}{notice && <p role="status" className="mt-5 text-sm text-primary">{notice}</p>}
    <h2 className="mt-10 font-display text-2xl">Invitations</h2>
    {!invitations.length ? <p className="py-8 text-sm text-muted-foreground">No manager invitations yet.</p> : <div className="mt-5 divide-y divide-border">{invitations.map(invitation => {
      const expired = invitation.status === 'pending' && Date.parse(invitation.expires_at) <= Date.now();
      return <div key={invitation.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div className="min-w-0"><p className="font-medium">{invitation.display_name}</p><p className="mt-1 break-all text-sm text-muted-foreground">{invitation.email}</p><p className="mt-2 text-xs text-muted-foreground">Sent {dateLabel(invitation.created_at)}</p></div>
        <div className="flex items-center gap-3"><Status value={expired ? 'Expired' : invitation.status} />{invitation.status === 'pending' && <Button variant="outline" size="sm" disabled={busy} onClick={() => cancel(invitation.id)}><Ban />Revoke</Button>}</div>
      </div>;
    })}</div>}
  </div>;
}