'use server';

import { randomBytes, randomInt } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from '@/lib/db/client';
import { CHALLENGE_COOKIE, SESSION_COOKIE, loginDestination, cookieOptions, demoLoginEnabled, hash } from './session';

export type LoginState = { error?: string; challengeId?: string; demoCode?: string; email?: string };

export async function requestCode(_state: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (!demoLoginEnabled()) return { error: 'Inloggen is nog niet beschikbaar in deze omgeving.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: 'Vul een geldig e-mailadres in.' };
  const db = getDb();
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.disabledAt || !await loginDestination(user)) return { error: 'Voor dit account is geen beheertoegang beschikbaar.' };
  const code = String(randomInt(100000, 1000000));
  const browserToken = randomBytes(32).toString('hex');
  const result = await db.$transaction(async tx => {
    // Serialize requests for this account so concurrent resends cannot bypass the cooldown.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${user.id}::uuid FOR UPDATE`;
    const recent = await tx.loginChallenge.findFirst({ where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 30000) } } });
    if (recent) return null;
    await tx.loginChallenge.updateMany({ where: { userId: user.id, consumedAt: null }, data: { consumedAt: new Date() } });
    return tx.loginChallenge.create({ data: { userId: user.id, codeHash: hash(`${browserToken}:${code}`), browserHash: hash(browserToken), expiresAt: new Date(Date.now() + 600000) } });
  });
  if (!result) return { error: 'Wacht 30 seconden voordat u een nieuwe code aanvraagt.' };
  (await cookies()).set(CHALLENGE_COOKIE, browserToken, { ...cookieOptions, maxAge: 600 });
  return { challengeId: result.id, demoCode: code, email };
}

export async function verifyCode(_state: LoginState, form: FormData): Promise<LoginState> {
  if (!demoLoginEnabled()) return { error: 'Demo-inloggen is uitgeschakeld.' };
  const browserToken = (await cookies()).get(CHALLENGE_COOKIE)?.value;
  const id = String(form.get('challengeId') ?? '');
  const code = String(form.get('code') ?? '').trim();
  if (!browserToken || !/^[0-9a-f-]{36}$/i.test(id) || !/^\d{6}$/.test(code)) return { error: 'Vul de zescijferige code in of vraag een nieuwe code aan.' };
  const db = getDb();
  const token = randomBytes(32).toString('hex');
  const valid = await db.$transaction(async tx => {
    const candidate = await tx.loginChallenge.findUnique({ where: { id }, select: { userId: true } });
    if (!candidate) return false;
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${candidate.userId}::uuid FOR UPDATE`;
    const challenge = await tx.loginChallenge.findUnique({ where: { id }, include: { user: true } });
    if (!challenge || challenge.user.disabledAt) return false;
    const destination = challenge.user.platformRole === 'SUPERADMIN' ? '/superadmin' : (await tx.membership.findFirst({ where: { userId: challenge.userId, role: { in: ['ADMIN', 'OWNER'] }, status: 'ACTIVE', tenant: { status: { in: ['DRAFT', 'ACTIVE'] } } } }) ? '/company' : null);
    if (!destination) return false;
    const available = { id, browserHash: hash(browserToken), consumedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } };
    if (challenge.codeHash !== hash(`${browserToken}:${code}`)) {
      await tx.loginChallenge.updateMany({ where: available, data: { attempts: { increment: 1 } } });
      return false;
    }
    const consumed = await tx.loginChallenge.updateMany({ where: available, data: { consumedAt: new Date(), attempts: { increment: 1 } } });
    if (consumed.count !== 1) return false;
    await tx.authSession.create({ data: { userId: challenge.userId, tokenHash: hash(token), expiresAt: new Date(Date.now() + 8 * 3600000) } });
    return destination;
  });
  if (!valid) return { error: 'De code is onjuist, verlopen of al gebruikt. Na 5 pogingen is een nieuwe code nodig.' };
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: 8 * 3600 });
  jar.delete(CHALLENGE_COOKIE);
  redirect(valid);
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await getDb().authSession.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(SESSION_COOKIE);
  jar.delete(CHALLENGE_COOKIE);
  redirect('/login');
}
