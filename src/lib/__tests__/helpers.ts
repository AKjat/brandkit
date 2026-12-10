import { containsBlockedWord } from '../blocked';
import type { WriterOutput } from '../writer';

export function blockedFree(out: WriterOutput): boolean {
  return ![out.tagline, out.about, ...out.items].some(containsBlockedWord);
}
