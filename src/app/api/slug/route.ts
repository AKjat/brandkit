import { NextResponse, type NextRequest } from 'next/server';
import { slugSchema } from '@/lib/brand-schema';
import { slugTaken } from '@/server/brands';

export const dynamic = 'force-dynamic';

/** GET /api/slug?slug=… → { available, message } for the wizard's live check. */
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('slug') ?? '';
  const parsed = slugSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ available: false, message: parsed.error.issues[0]?.message });
  }
  const taken = await slugTaken(parsed.data);
  return NextResponse.json({
    available: !taken,
    message: taken ? 'That address is already taken.' : 'Available',
  });
}
