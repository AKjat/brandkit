/** Preset item icons. Shown decoratively (aria-hidden) next to the item name. */
export const ICONS = {
  coffee: '☕',
  cake: '🍰',
  bread: '🥐',
  bowl: '🥣',
  scissors: '✂️',
  sparkle: '✨',
  shirt: '👕',
  dress: '👗',
  bag: '👜',
  camera: '📷',
  palette: '🎨',
  book: '📘',
  pencil: '✏️',
  plant: '🪴',
  leaf: '🌿',
  bolt: '⚡',
  phone: '📱',
  headphones: '🎧',
  gift: '🎁',
  star: '⭐',
} as const;
export type IconKey = keyof typeof ICONS;
export const ICON_KEYS = Object.keys(ICONS) as [IconKey, ...IconKey[]];
