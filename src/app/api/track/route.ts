import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isBot } from '@/lib/bots';
import { slugProblem } from '@/lib/slug';
import { recordStat } from '@/server/brands';

export const dynamic = 'force-dynamic';

const body = z.object({
  slug: z.string().refine((s) => slugProblem(s) === null),
  kind: z.enum(['view', 'whatsapp']),
});

/**
 * Cookie-free counters sent with navigator.sendBeacon. Nothing about the visitor is stored:
 * only a per-day count for the brand. Bots and unknown slugs are ignored.
 */
export async function POST(req: NextRequest) {
  if (isBot(req.headers.get('user-agent'))) return new NextResponse(null, { status: 204 });
  let json: unknown;
  try {
    json = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  await recordStat(parsed.data.slug, parsed.data.kind);
  return new NextResponse(null, { status: 204 });
}
