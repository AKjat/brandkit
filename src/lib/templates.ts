import type { BrandInput } from './brand-schema';
import type { Category } from './categories';
import { hoursAllWeek } from './hours';
import { DEFAULT_THEME, type Theme } from './theme';

export type TemplateKey = 'cafe' | 'salon' | 'boutique' | 'studio' | 'tutor' | 'shop';

export type Template = {
  key: TemplateKey;
  label: string;
  emoji: string;
  blurb: string;
  data: Omit<BrandInput, 'slug' | 'whatsapp' | 'mapsUrl' | 'instagram' | 'contactUrl'>;
};

const theme = (t: Partial<Theme> & Pick<Theme, 'colors'>): Theme => ({ ...DEFAULT_THEME, ...t });

export const TEMPLATES: Template[] = [
  {
    key: 'cafe',
    label: 'Café',
    emoji: '☕',
    blurb: 'Warm tones, a menu grid and early opening hours.',
    data: {
      name: 'Morning Pour',
      tagline: 'Small-batch coffee and fresh bakes, every morning',
      category: 'cafe',
      theme: theme({
        colors: { primary: '#8a4b2a', background: '#fbf6f0', text: '#2b1d16' },
        font: 'rounded',
        radius: 16,
        layout: 'grid',
      }),
      about:
        'A neighbourhood café pouring small-batch coffee and baking everything in-house each morning. Pull up a chair, or message us to keep your order ready.',
      hours: hoursAllWeek('07:30', '20:00', ['mon']),
      items: [
        {
          name: 'Flat white',
          description: 'Double shot with silky milk.',
          price: 180,
          icon: 'coffee',
        },
        {
          name: 'Butter croissant',
          description: 'Laminated by hand, baked at dawn.',
          price: 140,
          icon: 'bread',
        },
        {
          name: 'Banana bread',
          description: 'Thick slices, lightly toasted.',
          price: 120,
          icon: 'cake',
        },
        {
          name: 'Granola bowl',
          description: 'House granola, yoghurt and fruit.',
          price: 220,
          icon: 'bowl',
        },
      ],
    },
  },
  {
    key: 'salon',
    label: 'Salon',
    emoji: '✂️',
    blurb: 'Elegant serif type and a clear list of services.',
    data: {
      name: 'Studio Lumen',
      tagline: 'Cuts, colour and care in a calm space',
      category: 'salon',
      theme: theme({
        colors: { primary: '#6b2d5c', background: '#fcf7fb', text: '#24131f' },
        font: 'serif',
        radius: 8,
        layout: 'list',
      }),
      about:
        'A calm, appointment-first salon for cuts, colour and treatments. Tell us what you have in mind on WhatsApp and we will suggest a time.',
      hours: hoursAllWeek('10:00', '19:30', ['tue']),
      items: [
        {
          name: 'Haircut & styling',
          description: 'Consultation, wash, cut and finish.',
          price: 600,
          icon: 'scissors',
        },
        {
          name: 'Global colour',
          description: 'Single-tone colour with a gloss.',
          price: 2400,
          icon: 'palette',
        },
        {
          name: 'Hair spa',
          description: 'Deep-conditioning treatment and massage.',
          price: 1200,
          icon: 'sparkle',
        },
      ],
    },
  },
  {
    key: 'boutique',
    label: 'Boutique',
    emoji: '👗',
    blurb: 'A clean grid for a small, curated collection.',
    data: {
      name: 'Thread & Tide',
      tagline: 'Easy, everyday clothes in natural fabrics',
      category: 'boutique',
      theme: theme({
        colors: { primary: '#0b5c7a', background: '#f3f9fb', text: '#0f1f26' },
        font: 'sans',
        radius: 4,
        layout: 'grid',
      }),
      about:
        'A small boutique of relaxed, breathable clothing in cotton and linen. New pieces arrive in small runs, so message us to check sizes.',
      hours: hoursAllWeek('11:00', '20:30'),
      items: [
        {
          name: 'Linen shirt',
          description: 'Relaxed fit, garment-washed.',
          price: 1800,
          icon: 'shirt',
        },
        {
          name: 'Wrap dress',
          description: 'Soft cotton with a tie waist.',
          price: 2600,
          icon: 'dress',
        },
        {
          name: 'Canvas tote',
          description: 'Sturdy, roomy, hand-printed.',
          price: 700,
          icon: 'bag',
        },
      ],
    },
  },
  {
    key: 'studio',
    label: 'Studio',
    emoji: '📷',
    blurb: 'Bold dark theme for photographers and designers.',
    data: {
      name: 'Northlight Studio',
      tagline: 'Portraits and product photos with natural light',
      category: 'studio',
      theme: theme({
        colors: { primary: '#f2c14e', background: '#16181d', text: '#f2f2f0' },
        font: 'sans',
        radius: 2,
        layout: 'list',
      }),
      about:
        'An independent photo studio for portraits, small products and food. Share your idea and we will send a simple quote.',
      hours: hoursAllWeek('10:00', '18:00', ['sun']),
      items: [
        {
          name: 'Portrait session',
          description: 'One hour, ten edited photos.',
          price: 3500,
          icon: 'camera',
        },
        {
          name: 'Product shoot',
          description: 'Up to 15 products on a clean backdrop.',
          price: 6000,
          icon: 'star',
        },
      ],
    },
  },
  {
    key: 'tutor',
    label: 'Tutor',
    emoji: '📘',
    blurb: 'Friendly and clear, with classes and timings.',
    data: {
      name: 'Bright Steps Tutoring',
      tagline: 'Patient maths and science tutoring for grades 6–10',
      category: 'tutor',
      theme: theme({
        colors: { primary: '#2f5d3a', background: '#f4f7f2', text: '#18221a' },
        font: 'rounded',
        radius: 14,
        layout: 'list',
      }),
      about:
        'Small-group and one-to-one tutoring that builds confidence step by step. Message us for a free first session.',
      hours: hoursAllWeek('16:00', '20:00', ['sun']),
      items: [
        {
          name: 'Maths (grades 6–8)',
          description: 'Twice a week, groups of four.',
          price: 2500,
          icon: 'pencil',
        },
        {
          name: 'Science (grades 9–10)',
          description: 'Concepts, practice and past papers.',
          price: 3200,
          icon: 'book',
        },
        {
          name: 'One-to-one session',
          description: 'A focused hour on any topic.',
          price: 800,
          icon: 'star',
        },
      ],
    },
  },
  {
    key: 'shop',
    label: 'Shop',
    emoji: '🛍️',
    blurb: 'A product grid with prices and quick enquiries.',
    data: {
      name: 'Corner Goods',
      tagline: 'Useful everyday things, picked with care',
      category: 'shop',
      theme: theme({
        colors: { primary: '#a4472a', background: '#ffffff', text: '#1a1f2b' },
        font: 'sans',
        radius: 10,
        layout: 'grid',
      }),
      about:
        'A small local shop with a short list of things we would use ourselves. Ask about anything on WhatsApp and we will reply quickly.',
      hours: hoursAllWeek('09:30', '21:00'),
      items: [
        {
          name: 'Gift box',
          description: 'A small curated set, wrapped.',
          price: 900,
          icon: 'gift',
        },
        {
          name: 'Desk plant',
          description: 'Low-light friendly, in a ceramic pot.',
          price: 450,
          icon: 'plant',
        },
        { name: 'Phone stand', description: 'Folding aluminium stand.', price: 350, icon: 'phone' },
      ],
    },
  },
];

const BLANK_CATEGORY: Category = 'other';

/** Empty wizard state ("Start blank"). */
export function blankBrand(): BrandInput {
  return {
    slug: '',
    name: '',
    tagline: '',
    category: BLANK_CATEGORY,
    theme: DEFAULT_THEME,
    about: '',
    whatsapp: '',
    mapsUrl: '',
    instagram: '',
    contactUrl: '',
    hours: hoursAllWeek('10:00', '19:00', ['sun']),
    items: [],
  };
}

/** Wizard state pre-filled from a business template. */
export function fromTemplate(key: TemplateKey): BrandInput {
  const t = TEMPLATES.find((x) => x.key === key);
  if (!t) return blankBrand();
  return {
    ...blankBrand(),
    ...(JSON.parse(JSON.stringify(t.data)) as Template['data']),
  };
}
