'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { brandSchema, fieldErrors, type BrandInput } from '@/lib/brand-schema';
import { hashIp, hashToken, newEditToken, verifyToken } from '@/lib/token';
import {
  CREATES_PER_DAY,
  brandTag,
  createsToday,
  getEditHash,
  insertBrand,
  slugTaken,
  updateBrand,
} from '@/server/brands';
import { clientIp, ipSecret } from '@/server/request';

export type ActionResult =
  | { ok: true; slug: string; editToken?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function createBrandAction(input: BrandInput): Promise<ActionResult> {
  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Please fix the highlighted fields.',
      fieldErrors: fieldErrors(parsed.error),
    };
  }
  const brand = parsed.data;

  const ipHash = hashIp(await clientIp(), ipSecret());
  if ((await createsToday(ipHash)) >= CREATES_PER_DAY) {
    return {
      ok: false,
      error: `You can create ${CREATES_PER_DAY} demo sites a day. Please try again tomorrow.`,
    };
  }
  if (await slugTaken(brand.slug)) {
    return {
      ok: false,
      error: 'That address is already taken.',
      fieldErrors: { slug: 'That address is already taken.' },
    };
  }

  const token = newEditToken();
  try {
    await insertBrand(brand, { editTokenHash: hashToken(token), ipHash, isDemo: true });
  } catch (err) {
    // A concurrent create can still win the unique slug index.
    if (err instanceof Error && /brands_slug_key|unique/i.test(err.message)) {
      return {
        ok: false,
        error: 'That address is already taken.',
        fieldErrors: { slug: 'That address is already taken.' },
      };
    }
    throw err;
  }
  revalidateTag(brandTag(brand.slug));
  return { ok: true, slug: brand.slug, editToken: token };
}

export async function updateBrandAction(
  slug: string,
  token: string,
  input: BrandInput,
): Promise<ActionResult> {
  const found = await getEditHash(slug);
  if (!found || !verifyToken(token, found.hash)) {
    return { ok: false, error: 'This edit link is not valid.' };
  }
  // The address is fixed once published.
  const parsed = brandSchema.safeParse({ ...input, slug });
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Please fix the highlighted fields.',
      fieldErrors: fieldErrors(parsed.error),
    };
  }
  await updateBrand(found.id, parsed.data);
  revalidateTag(brandTag(slug));
  revalidatePath(`/s/${slug}`);
  return { ok: true, slug };
}
