import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'littlewish_owner';
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

function sameHash(actual, expected) {
  const actualBuffer = Buffer.from(actual, 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

function signature(value, secret) {
  return createHmac('sha256', secret).update(value).digest('hex');
}

export function createSession(secret) {
  const expires = (Date.now() + SESSION_DURATION_MS).toString(36);
  const payload = `${expires}.${randomBytes(16).toString('hex')}`;
  return `${payload}.${signature(payload, secret)}`;
}

export function validSession(request, secret) {
  if (!secret) return false;
  const cookie = String(request.headers.cookie || '').split(';').map((item) => item.trim()).find((item) => item.startsWith(`${SESSION_COOKIE}=`));
  const token = cookie?.slice(SESSION_COOKIE.length + 1) || '';
  if (!/^[a-z0-9]+\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token)) return false;
  const lastDot = token.lastIndexOf('.');
  const payload = token.slice(0, lastDot);
  const expires = Number.parseInt(payload.split('.')[0], 36);
  return Number.isSafeInteger(expires) && expires > Date.now() && sameHash(token.slice(lastDot + 1), signature(payload, secret));
}
