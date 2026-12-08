export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export function normalizeHex(raw: string): string {
  const clean = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`.toUpperCase();
  }
  return '#000000';
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexToHsl(hex: string): HslColor {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;

  return {
    h: Math.round((h / 6) * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function srgbLinear(c: number): number {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const l1 = 0.2126 * srgbLinear(c1.r) + 0.7152 * srgbLinear(c1.g) + 0.0722 * srgbLinear(c1.b);
  const l2 = 0.2126 * srgbLinear(c2.r) + 0.7152 * srgbLinear(c2.g) + 0.0722 * srgbLinear(c2.b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

const REFERENCE_NAMES: Array<{ name: string; hex: string }> = [
  { name: 'Obsidian', hex: '#09090B' },
  { name: 'Midnight Slate', hex: '#0F172A' },
  { name: 'Deep Indigo', hex: '#312E81' },
  { name: 'Electric Indigo', hex: '#4F46E5' },
  { name: 'Periwinkle', hex: '#818CF8' },
  { name: 'Violet Prism', hex: '#7C3AED' },
  { name: 'Sky Cyan', hex: '#0EA5E9' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber Gold', hex: '#F59E0B' },
  { name: 'Crimson', hex: '#EF4444' },
  { name: 'Rose', hex: '#F43F5E' },
  { name: 'Porcelain', hex: '#F8FAFC' },
  { name: 'Pure White', hex: '#FFFFFF' },
];

export function getColorName(hex: string): string {
  const target = hexToRgb(hex);
  let best = 'Custom Tone';
  let bestDist = Infinity;
  for (const ref of REFERENCE_NAMES) {
    const c = hexToRgb(ref.hex);
    const d = (target.r - c.r) ** 2 + (target.g - c.g) ** 2 + (target.b - c.b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = ref.name;
    }
  }
  return best;
}
