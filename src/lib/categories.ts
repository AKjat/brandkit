export const CATEGORIES = {
  cafe: 'Café & bakery',
  salon: 'Salon & beauty',
  boutique: 'Boutique & fashion',
  studio: 'Studio & creative',
  tutor: 'Tutor & classes',
  shop: 'Shop & electronics',
  plants: 'Plants & garden',
  other: 'Something else',
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [Category, ...Category[]];
