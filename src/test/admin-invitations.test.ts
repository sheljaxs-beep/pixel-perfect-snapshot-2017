import { describe, expect, it } from 'vitest';
import { invitationSchema, canAcceptInvitation, setupPasswordSchema } from '@/lib/admin-invitations';

const invitation = { status: 'pending', expires_at: '2026-12-10T06:00:00Z', invited_user_id: 'invited-user' };
const now = Date.parse('2026-12-03T06:00:00Z');
describe('store manager invitations', () => {
  it('normalizes manager email and name', () => {
    expect(invitationSchema.parse({ name: ' Manager ', email: ' Manager@Example.com ', origin: 'http://localhost:8080' })).toMatchObject({ name: 'Manager', email: 'manager@example.com' });
  });
  it('rejects redirects outside the store', () => {
    expect(invitationSchema.safeParse({ name: 'Manager', email: 'manager@example.com', origin: 'https://attacker.example' }).success).toBe(false);
  });
  it('accepts only the bound manager account', () => {
    expect(canAcceptInvitation(invitation, 'invited-user', now)).toBe(true);
    expect(canAcceptInvitation(invitation, 'another-user', now)).toBe(false);
  });
  it('rejects expired invitations, including the exact expiry time', () => {
    expect(canAcceptInvitation(invitation, 'invited-user', Date.parse(invitation.expires_at))).toBe(false);
  });
  it('rejects revoked and already accepted invitations', () => {
    expect(canAcceptInvitation({ ...invitation, status: 'revoked' }, 'invited-user', now)).toBe(false);
    expect(canAcceptInvitation({ ...invitation, status: 'accepted' }, 'invited-user', now)).toBe(false);
  });
  it('requires a matching password with at least eight characters', () => {
    expect(setupPasswordSchema.safeParse({ password: 'short', confirmation: 'short' }).success).toBe(false);
    expect(setupPasswordSchema.safeParse({ password: 'LongEnough123', confirmation: 'Different123' }).success).toBe(false);
    expect(setupPasswordSchema.safeParse({ password: 'LongEnough123', confirmation: 'LongEnough123' }).success).toBe(true);
  });
});