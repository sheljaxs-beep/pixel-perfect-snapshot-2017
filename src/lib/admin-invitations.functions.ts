import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { invitationSchema, canAcceptInvitation } from './admin-invitations';

export const getManagerInvitations = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || role.data !== true) throw new Error('Administrator access required');
  const result = await context.supabase.from('admin_invitations').select('*').order('created_at', { ascending: false }).limit(100);
  if (result.error) throw new Error('Unable to load manager invitations');
  return result.data;
});

export const inviteStoreManager = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(value => invitationSchema.parse(value)).handler(async ({ data, context }) => {
    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error || role.data !== true) throw new Error('Administrator access required');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const existing = await supabaseAdmin.from('profiles').select('id').eq('email', data.email).maybeSingle();
    if (existing.error) throw new Error('Unable to check this manager account');
    if (existing.data) {
      const access = await supabaseAdmin.from('user_roles').select('id').eq('user_id', existing.data.id).eq('role', 'admin').maybeSingle();
      if (access.error) throw new Error('Unable to check manager access');
      if (access.data) throw new Error('This account already has administrator access.');
    }
    const previous = await supabaseAdmin.from('admin_invitations').select('id,created_at').eq('email', data.email).maybeSingle();
    if (previous.error) throw new Error('Unable to check previous invitations');
    if (previous.data && Date.now() - Date.parse(previous.data.created_at) < 60_000) throw new Error('Please wait a minute before sending another invitation.');
    const now = new Date();
    const pending = await supabaseAdmin.from('admin_invitations').upsert({
      email: data.email, display_name: data.name, invited_by: context.userId,
      invited_user_id: existing.data?.id ?? null, status: 'pending', accepted_at: null,
      created_at: now.toISOString(), expires_at: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }, { onConflict: 'email' }).select('id').single();
    if (pending.error) throw new Error('Unable to save the invitation');
    const redirectTo = `${data.origin}/accept-invitation`;
    if (existing.data) {
      const sent = await supabaseAdmin.auth.resetPasswordForEmail(data.email, { redirectTo });
      if (!sent.error) return { sent: true };
    } else {
      const sent = await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, { redirectTo, data: { full_name: data.name } });
      if (!sent.error && sent.data.user) {
        const linked = await supabaseAdmin.from('admin_invitations').update({ invited_user_id: sent.data.user.id }).eq('id', pending.data.id).eq('status', 'pending');
        if (!linked.error) return { sent: true };
      }
    }
    await supabaseAdmin.from('admin_invitations').update({ status: 'revoked' }).eq('id', pending.data.id);
    throw new Error('The invitation could not be sent. Please try again.');
  });

export const revokeManagerInvitation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(value => z.object({ id: z.string().uuid() }).parse(value)).handler(async ({ data, context }) => {
    const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (role.error || role.data !== true) throw new Error('Administrator access required');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('admin_invitations').update({ status: 'revoked' }).eq('id', data.id).eq('status', 'pending');
    if (result.error) throw new Error('Unable to revoke the invitation');
    return { revoked: true };
  });

export const getMyManagerInvitation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('admin_invitations').select('display_name,status,expires_at,invited_user_id').eq('invited_user_id', context.userId).eq('email', String(context.claims['email'] ?? '').toLowerCase()).maybeSingle();
  if (result.error || !result.data || !canAcceptInvitation(result.data, context.userId)) throw new Error('This invitation is expired, revoked, or belongs to another account.');
  return { name: result.data.display_name };
});

export const acceptManagerInvitation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.rpc('accept_admin_invitation');
  if (result.error) throw new Error('This invitation is no longer valid. Ask an administrator for a new invitation.');
  return { accepted: true };
});