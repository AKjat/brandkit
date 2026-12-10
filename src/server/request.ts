import 'server-only';
import { headers } from 'next/headers';

/** Best-effort client IP. On Vercel, x-forwarded-for is set by the platform. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]!.trim();
  return h.get('x-real-ip') ?? 'unknown';
}

export function ipSecret(): string {
  const s = process.env.IP_HASH_SECRET;
  if (!s) throw new Error('IP_HASH_SECRET is not set.');
  return s;
}
