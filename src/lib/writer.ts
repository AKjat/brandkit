import { LIMITS } from './brand-schema';
import type { Category } from './categories';

/**
 * "Write it for me", instant edition: fills category phrase banks with the owner's own
 * one-line description and keywords. No network, no model, deterministic per variant.
 */

export type WriterInput = {
  name: string;
  category: Category;
  /** One line from the owner, e.g. "sourdough bakery near the station". */
  description: string;
  keywords: string[];
  itemNames: string[];
};

export const VARIANTS = 3;

export type WriterOutput = { tagline: string; about: string; items: string[] };

type Bank = {
  noun: string;
  taglines: string[];
  openers: string[];
  promises: string[];
  closers: string[];
  item: string[];
};

const BANKS: Record<Category, Bank> = {
  cafe: {
    noun: 'café',
    taglines: ['{kw} made fresh every day', 'Good {kw}, warm welcomes', 'Your daily stop for {kw}'],
    openers: ['{name} is a {desc}.', 'At {name}, we are a {desc}.', 'Welcome to {name}, a {desc}.'],
    promises: [
      'Everything is made in small batches, so it is fresh when it reaches you.',
      'We keep the menu short so every item gets our full attention.',
      'Come in for a quick bite or stay a while; there is always a seat.',
    ],
    closers: [
      'Message us on WhatsApp to keep your order ready.',
      'Say hello on WhatsApp and we will set something aside for you.',
    ],
    item: [
      'Freshly made {item}, a regular favourite.',
      'Our {item}, made in-house each morning.',
      '{item}, simple and done well.',
    ],
  },
  salon: {
    noun: 'salon',
    taglines: [
      '{kw} with care and attention',
      'Look and feel your best with {kw}',
      'Calm, unhurried {kw}',
    ],
    openers: ['{name} is a {desc}.', 'At {name}, we are a {desc}.', '{name} is your local {desc}.'],
    promises: [
      'Every visit starts with a short chat about what you want.',
      'We use gentle, good-quality products and never rush an appointment.',
      'Our team keeps learning, so you get techniques that suit you.',
    ],
    closers: [
      'Message us on WhatsApp to find a time that suits you.',
      'Book your slot on WhatsApp.',
    ],
    item: [
      '{item}, tailored to you.',
      'A relaxed {item} with a proper consultation.',
      '{item}, done carefully from start to finish.',
    ],
  },
  boutique: {
    noun: 'boutique',
    taglines: ['{kw} for every day', 'Thoughtfully chosen {kw}', 'Easy pieces in {kw}'],
    openers: ['{name} is a {desc}.', '{name} is a small {desc}.', 'Welcome to {name}, a {desc}.'],
    promises: [
      'We stock small runs, so pieces feel personal rather than mass-produced.',
      'Every piece is chosen for comfort, quality and how long it will last.',
      'Sizes move quickly, so ask us and we will check for you.',
    ],
    closers: [
      'Message us on WhatsApp to check sizes and colours.',
      'Ask us on WhatsApp and we will send photos.',
    ],
    item: [
      '{item}, chosen for comfort and fit.',
      'Our {item}, made to be worn often.',
      'A versatile {item} that goes with everything.',
    ],
  },
  studio: {
    noun: 'studio',
    taglines: [
      '{kw} with a personal touch',
      'Thoughtful {kw}, made for you',
      'Bring your idea; we will handle the {kw}',
    ],
    openers: [
      '{name} is an independent {desc}.',
      '{name} is a {desc}.',
      'At {name}, we run a {desc}.',
    ],
    promises: [
      'Every project starts with listening to what you need.',
      'We keep things simple: a clear quote, a clear timeline and no surprises.',
      'Small team, direct contact, careful work.',
    ],
    closers: [
      'Share your idea on WhatsApp for a quick quote.',
      'Message us on WhatsApp to check availability.',
    ],
    item: [
      '{item}, planned around your brief.',
      'A complete {item}, from planning to delivery.',
      '{item} with clear pricing and quick turnaround.',
    ],
  },
  tutor: {
    noun: 'tutoring service',
    taglines: ['Patient, friendly {kw}', 'Build confidence with {kw}', '{kw} that actually sticks'],
    openers: [
      '{name} offers {desc}.',
      'At {name}, we provide {desc}.',
      '{name} is all about {desc}.',
    ],
    promises: [
      'We go at the learner’s pace and explain things more than one way.',
      'Small groups mean every student gets attention and room to ask questions.',
      'Parents get regular, honest updates on progress.',
    ],
    closers: [
      'Message us on WhatsApp to book a free first session.',
      'Ask us on WhatsApp about timings and batches.',
    ],
    item: [
      '{item}, at a comfortable pace.',
      '{item} with practice and regular feedback.',
      'Focused {item} that builds confidence.',
    ],
  },
  shop: {
    noun: 'shop',
    taglines: ['{kw} you can rely on', 'Honest prices on {kw}', 'Your local stop for {kw}'],
    openers: [
      '{name} is a {desc}.',
      '{name} is a friendly {desc}.',
      'Welcome to {name}, a {desc}.',
    ],
    promises: [
      'We only stock things we would happily use ourselves.',
      'Clear prices, real advice and help after you buy.',
      'If we do not have it, we will tell you where to find it.',
    ],
    closers: [
      'Message us on WhatsApp to check stock.',
      'Ask us anything on WhatsApp and we will reply quickly.',
    ],
    item: [
      '{item}, tested and ready to go.',
      'A reliable {item} at a fair price.',
      '{item}, backed by friendly support.',
    ],
  },
  plants: {
    noun: 'plant shop',
    taglines: ['{kw} for every corner', 'Easy-care {kw}, happily potted', 'Bring home some {kw}'],
    openers: ['{name} is a {desc}.', '{name} is a small {desc}.', 'Welcome to {name}, a {desc}.'],
    promises: [
      'Every plant leaves with simple care tips.',
      'We grow and pot with care, and we are happy to help long after you buy.',
      'Not sure where to start? Tell us about your light and we will suggest a plant.',
    ],
    closers: [
      'Message us on WhatsApp to reserve a plant.',
      'Send us a photo on WhatsApp for plant advice.',
    ],
    item: [
      '{item}, healthy and ready to grow.',
      'A happy {item}, potted and ready.',
      '{item}, easy to care for.',
    ],
  },
  other: {
    noun: 'local business',
    taglines: ['{kw}, done well', 'Friendly, reliable {kw}', 'Your go-to for {kw}'],
    openers: ['{name} is a {desc}.', 'At {name}, we are a {desc}.', 'Welcome to {name}, a {desc}.'],
    promises: [
      'We keep things simple and take care with every customer.',
      'Quality first, with fair prices and clear answers.',
      'We are a small team, so you always talk to someone who cares.',
    ],
    closers: [
      'Message us on WhatsApp with any question.',
      'Say hello on WhatsApp and we will get back to you.',
    ],
    item: [
      '{item}, done properly.',
      'Our {item}, a customer favourite.',
      '{item} with care and attention.',
    ],
  },
};

function pick<T>(list: T[], variant: number, offset = 0): T {
  return list[(variant + offset) % list.length]!;
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 1)).replace(/[,;:\s]+$/, '')}…`;
}

function sentenceCase(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Strip anything that is not plain text and squash whitespace. */
export function sanitise(text: string): string {
  return text.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}

export function writeCopy(input: WriterInput, rawVariant = 0): WriterOutput {
  const variant = ((rawVariant % VARIANTS) + VARIANTS) % VARIANTS;
  const bank = BANKS[input.category] ?? BANKS.other;
  const name = sanitise(input.name) || 'We';
  const desc = sanitise(input.description).replace(/[.!]+$/, '') || `friendly ${bank.noun}`;
  const descLower = desc.charAt(0).toLowerCase() + desc.slice(1);
  const kws = input.keywords.map(sanitise).filter(Boolean);
  const kw =
    kws[variant % Math.max(kws.length, 1)] ?? (desc.split(' ').slice(-2).join(' ') || bank.noun);

  const fill = (t: string, extra: Record<string, string> = {}) =>
    t
      .replace(/\{name\}/g, name)
      .replace(/\{desc\}/g, descLower)
      .replace(/\{kw\}/g, kw)
      .replace(/\{(\w+)\}/g, (m, k: string) => extra[k] ?? m);

  const tagline = clip(sentenceCase(fill(pick(bank.taglines, variant))), LIMITS.tagline);

  const extraKw = kws.length > 1 ? ` Ask us about ${kws.slice(0, 3).join(', ')}.` : '';
  const about = clip(
    [
      fill(pick(bank.openers, variant)),
      pick(bank.promises, variant),
      pick(bank.promises, variant, 1),
    ].join(' ') +
      extraKw +
      ' ' +
      pick(bank.closers, variant),
    LIMITS.about,
  );

  const items = input.itemNames.map((itemName, i) =>
    itemName.trim()
      ? clip(
          sentenceCase(
            fill(pick(bank.item, variant, i), { item: sanitise(itemName).toLowerCase() }),
          ),
          LIMITS.itemDescription,
        )
      : '',
  );

  return { tagline, about, items };
}
