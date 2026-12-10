import type { Palette } from './contrast';

export const FONTS = {
  sans: {
    label: 'Clean sans',
    stack: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  serif: {
    label: 'Classic serif',
    stack: 'Georgia, Cambria, "Times New Roman", Times, serif',
  },
  rounded: {
    label: 'Friendly rounded',
    stack:
      'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
  },
} as const;
export type FontKey = keyof typeof FONTS;
export const FONT_KEYS = Object.keys(FONTS) as [FontKey, ...FontKey[]];

export const LAYOUTS = ['grid', 'list'] as const;
export type Layout = (typeof LAYOUTS)[number];

export type Theme = { colors: Palette; font: FontKey; radius: number; layout: Layout };

export const PRESET_PALETTES: { name: string; colors: Palette }[] = [
  { name: 'Navy', colors: { primary: '#1f3864', background: '#ffffff', text: '#1a1f2b' } },
  { name: 'Terracotta', colors: { primary: '#a4472a', background: '#fbf6f0', text: '#2b1d16' } },
  { name: 'Forest', colors: { primary: '#2f5d3a', background: '#f4f7f2', text: '#18221a' } },
  { name: 'Plum', colors: { primary: '#6b2d5c', background: '#fcf7fb', text: '#24131f' } },
  { name: 'Ocean', colors: { primary: '#0b5c7a', background: '#f3f9fb', text: '#0f1f26' } },
  { name: 'Charcoal', colors: { primary: '#f2c14e', background: '#16181d', text: '#f2f2f0' } },
];

export const DEFAULT_THEME: Theme = {
  colors: PRESET_PALETTES[0]!.colors,
  font: 'sans',
  radius: 12,
  layout: 'grid',
};
