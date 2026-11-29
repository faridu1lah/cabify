import 'server-only';
import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { getDb } from '@/lib/db/client';

export const DEMO_EMAIL = 'superadmin@cabfiy.demo';
export const SESSION_COOKIE = 'cabfiy-session';
export const CHALLENGE_COOKIE = 'cabfiy-challenge';
export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
export const demoLoginEnabled = () => process.env.NODE_ENV === 'development' && process.env.DEMO_LOGIN_ENABLED === 'true';
export const cookieOptions = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' };

export async function currentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await getDb().authSession.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  if (!session || session.expiresAt <= new Date() || session.user.disabledAt) return null;
  return session.user;
}
export async function currentAdmin() {
  const user = await currentUser();
  return user?.platformRole === 'SUPERADMIN' ? user : null;
}
export async function loginDestination(user: { id: string; platformRole: string }) {
  if (user.platformRole === 'SUPERADMIN') return '/superadmin';
  const membership = await getDb().membership.findFirst({ where: { userId: user.id, role: { in: ['ADMIN', 'OWNER'] }, status: 'ACTIVE', tenant: { status: { in: ['DRAFT', 'ACTIVE'] } } } });
  return membership ? '/bedrijf' : null;
}
export async function requireTenantManager(tenantId: string) {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (user.platformRole === 'SUPERADMIN') return user;
  if (!/^[0-9a-f-]{36}$/i.test(tenantId)) notFound();
  const membership = await getDb().membership.findFirst({ where: { tenantId, userId: user.id, role: { in: ['ADMIN', 'OWNER'] }, status: 'ACTIVE', tenant: { status: { in: ['DRAFT', 'ACTIVE'] } } } });
  if (!membership) notFound();
  return user;
}
export async function requireAdmin() {
  const user = await currentAdmin();
  if (!user) redirect('/login');
  return user;
}
