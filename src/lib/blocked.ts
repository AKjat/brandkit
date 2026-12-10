/** The list is stored ROT13-encoded so the source does not read as a list of slurs. */
function rot13(s: string): string {
  return s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
}

/**
 * A deliberately small blocked-words list for a public demo. It is not a moderation system:
 * it stops the obvious abuse (slurs, scams, adult spam) from appearing on demo sites.
 */
const BLOCKED = (
  [
    'shpx',
    'fuvg',
    'ovgpu',
    'phag',
    'avttre',
    'snttbg',
    'cbea',
    'kkk',
    'rfpbeg',
    'pnfvab',
    'ivnten',
    'pelcgb tvirnjnl',
    'serr zbarl',
    'onax ybtva',
    'cnffjbeq',
    'xvyy lbhefrys',
  ] as const
).map(rot13);

function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[@4]/g, 'a')
    .replace(/0/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/\$/g, 's')
    .replace(/[^a-z ]+/g, ' ')
    .replace(/\s+/g, ' ');
}

/** Join letters spelled out one by one ("c a s i n o" → "casino"). */
function joinSpelledOut(text: string): string {
  return text.replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (m) => m.replace(/ /g, ''));
}

const PATTERNS = BLOCKED.map((w) => new RegExp(`(^| )${w}`));

/**
 * True when the text contains a blocked word or phrase, also when disguised with digits,
 * symbols or spaced-out letters. Words match at a word start, so "cup or nothing" is fine.
 */
export function containsBlockedWord(text: string): boolean {
  const n = joinSpelledOut(normalise(text));
  return PATTERNS.some((re) => re.test(n));
}
