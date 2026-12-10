import type { BrandInput } from './brand-schema';
import { hoursAllWeek } from './hours';

/** Three fictional, non-expiring showcase brands seeded into every environment. */
export const SHOWCASE: BrandInput[] = [
  {
    slug: 'kettle-crumb',
    name: 'Kettle & Crumb',
    tagline: 'Sourdough, buns and good tea from a tiny corner bakery',
    category: 'cafe',
    theme: {
      colors: { primary: '#8a4b2a', background: '#fbf4ea', text: '#2b1d16' },
      font: 'serif',
      radius: 18,
      layout: 'grid',
    },
    about:
      'Kettle & Crumb is a fictional corner bakery. We bake sourdough overnight, fill the counter with buns by eight, and keep the kettle on all day. Message us before noon and we will set a loaf aside.',
    whatsapp: '+91 90000 00001',
    mapsUrl: 'https://maps.google.com/?q=bakery',
    instagram: 'kettle.and.crumb',
    contactUrl: '',
    hours: {
      ...hoursAllWeek('07:00', '19:00', ['mon']),
      sat: { closed: false, open: '07:00', close: '21:00' },
    },
    items: [
      {
        name: 'Country sourdough',
        description: 'Long-fermented loaf with a crackly crust.',
        price: 220,
        icon: 'bread',
      },
      {
        name: 'Cardamom bun',
        description: 'Soft, knotted and glazed with sugar syrup.',
        price: 90,
        icon: 'cake',
      },
      {
        name: 'Masala chai',
        description: 'Brewed strong with ginger and spice.',
        price: 60,
        icon: 'coffee',
      },
      {
        name: 'Almond croissant',
        description: 'Twice-baked with frangipane.',
        price: 160,
        icon: 'bread',
      },
      {
        name: 'Celebration cake',
        description: 'Made to order with two days’ notice.',
        price: null,
        icon: 'gift',
      },
    ],
  },
  {
    slug: 'voltline',
    name: 'Voltline',
    tagline: 'Repairs and accessories for the gadgets you rely on',
    category: 'shop',
    theme: {
      colors: { primary: '#3ddc97', background: '#0e1116', text: '#e9edf3' },
      font: 'sans',
      radius: 6,
      layout: 'list',
    },
    about:
      'Voltline is a fictional electronics counter for honest repairs and accessories that last. Send a photo of the problem on WhatsApp and we will tell you what it should cost before you visit.',
    whatsapp: '+91 90000 00002',
    mapsUrl: 'https://maps.google.com/?q=electronics',
    instagram: 'voltline.repairs',
    contactUrl: '',
    hours: hoursAllWeek('10:30', '21:30'),
    items: [
      {
        name: 'Screen replacement',
        description: 'Most phone models, same-day where parts are in stock.',
        price: null,
        icon: 'phone',
      },
      {
        name: 'Battery swap',
        description: 'Fitted and tested in about an hour.',
        price: 1499,
        icon: 'bolt',
      },
      {
        name: 'Wireless earbuds',
        description: 'Six-hour battery, two-year warranty.',
        price: 2299,
        icon: 'headphones',
      },
      {
        name: 'Fast charger',
        description: '30 W USB-C with a braided cable.',
        price: 899,
        icon: 'bolt',
      },
    ],
  },
  {
    slug: 'fernwood',
    name: 'Fernwood',
    tagline: 'Easy-care plants and pots, potted to order',
    category: 'plants',
    theme: {
      colors: { primary: '#2f5d3a', background: '#f2f5ee', text: '#18221a' },
      font: 'rounded',
      radius: 22,
      layout: 'grid',
    },
    about:
      'Fernwood is a fictional plant nursery for people who are new to plants. Every plant comes potted, with a care card, and we are happy to answer questions long after you take it home.',
    whatsapp: '+91 90000 00003',
    mapsUrl: 'https://maps.google.com/?q=nursery',
    instagram: 'fernwood.plants',
    contactUrl: '',
    hours: hoursAllWeek('08:00', '18:30', ['tue']),
    items: [
      {
        name: 'Snake plant',
        description: 'Thrives on neglect and low light.',
        price: 450,
        icon: 'plant',
      },
      {
        name: 'Pothos in a hanging pot',
        description: 'Trailing vines, quick to grow.',
        price: 380,
        icon: 'leaf',
      },
      {
        name: 'Herb trio',
        description: 'Basil, mint and coriander for a sunny sill.',
        price: 300,
        icon: 'leaf',
      },
      {
        name: 'Terracotta pot set',
        description: 'Three sizes with drainage saucers.',
        price: 650,
        icon: 'gift',
      },
      {
        name: 'Repotting service',
        description: 'Bring your plant; we refresh the soil and pot.',
        price: 150,
        icon: 'sparkle',
      },
      {
        name: 'Care consultation',
        description: 'Send a photo, get a care plan.',
        price: null,
        icon: 'star',
      },
    ],
  },
];
