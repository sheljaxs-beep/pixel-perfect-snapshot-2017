import { createFileRoute, redirect } from '@tanstack/react-router';
import { checkAdmin } from '@/lib/admin.functions';
import { AdminShell } from '@/components/admin/AdminShell';
export const Route = createFileRoute('/_authenticated/admin')({
 beforeLoad: async () => { const access = await checkAdmin(); if (!access.isAdmin) throw redirect({ to: '/auth' }); return { admin: access }; },
 component: AdminShell,
});
