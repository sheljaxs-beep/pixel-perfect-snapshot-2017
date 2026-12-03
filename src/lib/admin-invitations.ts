import { z } from 'zod';

export const invitationSchema = z.object({
  email: z.string().trim().email().max(254).transform(value => value.toLowerCase()),
  name: z.string().trim().min(1).max(100),
  origin: z.enum([
    'http://localhost:8080',
    'https://id-preview--a964080f-8e08-4377-9162-4ecddd9b3bf6.lovable.app',
    'https://pixel-perfect-snapshot-2017.lovable.app',
  ]),
}).strict();

export function canAcceptInvitation(invitation: { status: string; expires_at: string; invited_user_id: string | null }, userId: string, now = Date.now()) {
  return invitation.status === 'pending' && invitation.invited_user_id === userId && Date.parse(invitation.expires_at) > now;
}

export const setupPasswordSchema = z.object({
  password: z.string().min(8, 'Use at least eight characters.').max(128),
  confirmation: z.string(),
}).refine(value => value.password === value.confirmation, { message: 'Passwords do not match.', path: ['confirmation'] });