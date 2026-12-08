import { hexToRgb, normalizeHex } from './colorMath.ts';

function srgbToLinear(c: number): number {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
}

export function hexToOklchString(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + bk * bk);
  let H = Math.atan2(bk, a) * (180 / Math.PI);
  if (H < 0) H += 360;

  return `oklch(${(Math.round(L * 1000) / 1000).toFixed(3)} ${(Math.round(C * 1000) / 1000).toFixed(3)} ${(Math.round(H * 10) / 10).toFixed(1)})`;
}

export function toW3cDtcgJson(colors: string[], prefix = 'brand'): Record<string, unknown> {
  const safePrefix = prefix.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-') || 'brand';
  const group: Record<string, unknown> = {};
  colors.forEach((raw, idx) => {
    const hex = normalizeHex(raw);
    group[`${safePrefix}-${idx + 1}`] = {
      $type: 'color',
      $value: hex,
      $extensions: {
        'com.analogouscolor.oklch': hexToOklchString(hex),
      },
    };
  });
  return { color: group };
}

export function toTailwindV4ThemeCss(colors: string[], prefix = 'brand'): string {
  const safePrefix = prefix.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-') || 'brand';
  const lines = colors.map((raw, idx) => {
    const hex = normalizeHex(raw);
    return `  --color-${safePrefix}-${idx + 1}: ${hexToOklchString(hex)}; /* ${hex} */`;
  });
  return `@theme {\n${lines.join('\n')}\n}`;
}
