// src/utils/specimenExporter.ts - Vector SVG Specimen Card Generator for Figma, Pitch Decks & Client Handoffs
import { hexToRgb, hexToHsl, getColorName, getContrastRatio } from './colorMath.ts';

export interface SpecimenPaletteData {
  title: string;
  colors: string[];
  harmony_type?: string;
  project_name?: string;
  created_at?: string;
}

export function generateSpecimenSvg(palette: SpecimenPaletteData): string {
  const width = 1200;
  const height = 675;
  const colors = palette.colors && palette.colors.length > 0 
    ? palette.colors 
    : ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];
  
  const title = (palette.title || 'Harmonic Palette').replace(/[<>&"']/g, '');
  const project = (palette.project_name || 'General').replace(/[<>&"']/g, '');
  const dateStr = palette.created_at ? new Date(palette.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Calculate maximum contrast in palette
  let maxContrast = 1.0;
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const r = getContrastRatio(colors[i], colors[j]);
      if (r > maxContrast) maxContrast = r;
    }
  }
  const isAaa = maxContrast >= 7.0;
  const isAa = maxContrast >= 4.5;
  const wcagBadgeText = isAaa ? `WCAG AAA • ${maxContrast.toFixed(1)}:1` : isAa ? `WCAG AA • ${maxContrast.toFixed(1)}:1` : `Contrast • ${maxContrast.toFixed(1)}:1`;

  // Swatch geometry calculation
  const swatchCount = colors.length;
  const marginX = 80;
  const startY = 175;
  const swatchHeight = 350;
  const gap = 16;
  const availableWidth = width - (marginX * 2) - (gap * (swatchCount - 1));
  const swatchWidth = Math.floor(availableWidth / swatchCount);

  // Generate Swatches SVG
  const swatchesSvg = colors.map((hex, index) => {
    const x = marginX + index * (swatchWidth + gap);
    const rgb = hexToRgb(hex);
    const hsl = hexToHsl(hex);
    const name = getColorName(hex).replace(/[<>&"']/g, '');
    const role = index === 0 ? 'Primary' : index === 1 ? 'Secondary' : index === 2 ? 'Accent' : index === swatchCount - 1 ? 'Surface' : `Step ${index + 1}`;
    
    // Choose text color based on lightness
    const textColor = hsl.l > 60 ? '#0F172A' : '#FFFFFF';
    const subTextColor = hsl.l > 60 ? 'rgba(15,23,42,0.7)' : 'rgba(255,255,255,0.75)';

    return `
      <!-- Swatch ${index + 1} -->
      <g transform="translate(${x}, ${startY})">
        <!-- Color Block -->
        <rect width="${swatchWidth}" height="${swatchHeight}" rx="20" fill="${hex}" filter="drop-shadow(0 12px 24px rgba(0,0,0,0.35))" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"/>
        
        <!-- Swatch Index Pill (Top Left Inside Swatch) -->
        <rect x="16" y="16" width="28" height="28" rx="8" fill="${textColor}" fill-opacity="0.18"/>
        <text x="30" y="35" fill="${textColor}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" text-anchor="middle">${index + 1}</text>
        
        <!-- Role Badge (Top Right Inside Swatch) -->
        <rect x="${swatchWidth - 76}" y="16" width="60" height="22" rx="6" fill="${textColor}" fill-opacity="0.18"/>
        <text x="${swatchWidth - 46}" y="31" fill="${textColor}" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle">${role}</text>

        <!-- Information Pod Inside Swatch Base -->
        <rect x="12" y="${swatchHeight - 110}" width="${swatchWidth - 24}" height="98" rx="14" fill="${hsl.l > 60 ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.45)'}" backdrop-filter="blur(10px)" stroke="${textColor}" stroke-opacity="0.12" stroke-width="1"/>
        
        <!-- Color Human Name -->
        <text x="24" y="${swatchHeight - 84}" fill="${textColor}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800">${name}</text>
        
        <!-- HEX Code -->
        <text x="24" y="${swatchHeight - 64}" fill="${textColor}" font-family="ui-monospace, monospace" font-size="14" font-weight="900" letter-spacing="0.5">${hex.toUpperCase()}</text>
        
        <!-- RGB & HSL Values -->
        <text x="24" y="${swatchHeight - 44}" fill="${subTextColor}" font-family="ui-monospace, monospace" font-size="10" font-weight="600">RGB: ${rgb.r}, ${rgb.g}, ${rgb.b}</text>
        <text x="24" y="${swatchHeight - 26}" fill="${subTextColor}" font-family="ui-monospace, monospace" font-size="10" font-weight="600">HSL: ${hsl.h}°, ${hsl.s}%, ${hsl.l}%</text>
      </g>
    `;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="50%" stop-color="#0D131F"/>
      <stop offset="100%" stop-color="#070A10"/>
    </linearGradient>

    <!-- Header Accent Bar Gradient -->
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${colors[0]}"/>
      <stop offset="50%" stop-color="${colors[Math.floor(colors.length / 2)] || colors[0]}"/>
      <stop offset="100%" stop-color="${colors[colors.length - 1]}"/>
    </linearGradient>

    <!-- Glass Specular Highlight -->
    <linearGradient id="specularGlow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.00"/>
    </linearGradient>
  </defs>

  <!-- Deep Slate Studio Canvas -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>
  
  <!-- Subtle Outer Hairline Border -->
  <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="28" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>

  <!-- Top Ambient Glow -->
  <circle cx="200" cy="80" r="140" fill="${colors[0]}" opacity="0.15" filter="blur(60px)"/>
  <circle cx="1000" cy="80" r="140" fill="${colors[colors.length - 1]}" opacity="0.12" filter="blur(60px)"/>

  <!-- Top Brand Chromatic Strip -->
  <rect x="80" y="48" width="${width - 160}" height="4" rx="2" fill="url(#accentGrad)"/>

  <!-- Header Content -->
  <!-- Suite Category Tag -->
  <text x="80" y="80" fill="rgba(255,255,255,0.5)" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1.5">ANALOGOUS HARMONIC SUITE // SPECIMEN SPECIFICATION</text>

  <!-- Palette Title -->
  <text x="80" y="118" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="32" font-weight="900" letter-spacing="-0.5">${title}</text>
  
  <!-- Project Folder Badge -->
  <g transform="translate(${80 + title.length * 18 + 24}, 94)">
    <rect width="auto" height="26" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
    <!-- Folder Icon -->
    <path d="M4 17h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-6l-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="1.5" transform="translate(8, 4) scale(0.9)"/>
    <text x="32" y="17" fill="rgba(255,255,255,0.85)" font-family="ui-monospace, monospace" font-size="11" font-weight="700">${project}</text>
  </g>

  <!-- Right Header: WCAG Contrast Pill Badge -->
  <g transform="translate(${width - 240}, 92)">
    <rect width="160" height="32" rx="10" fill="${isAa ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)'}" stroke="${isAa ? 'rgba(16,185,129,0.4)' : 'rgba(245,158,11,0.4)'}" stroke-width="1.2"/>
    <circle cx="18" cy="16" r="4" fill="${isAa ? '#10B981' : '#F59E0B'}"/>
    <text x="32" y="21" fill="${isAa ? '#34D399' : '#FBBF24'}" font-family="ui-monospace, monospace" font-size="11" font-weight="800">${wcagBadgeText}</text>
  </g>

  <!-- Color Swatches Grid -->
  ${swatchesSvg}

  <!-- Footer Divider Line -->
  <line x1="80" y1="${height - 75}" x2="${width - 80}" y2="${height - 75}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>

  <!-- Footer Left: Calibration Specs -->
  <text x="80" y="${height - 48}" fill="rgba(255,255,255,0.4)" font-family="ui-monospace, monospace" font-size="11" font-weight="600">
    CALIBRATION: OKLCH &amp; DISPLAY P3 • ARCHIVED: ${dateStr.toUpperCase()}
  </text>

  <!-- Footer Right: Brand Attribution & URL -->
  <text x="${width - 80}" y="${height - 48}" fill="rgba(255,255,255,0.4)" font-family="ui-monospace, monospace" font-size="11" font-weight="600" text-anchor="end">
    analogouscolor.com • Professional Color Science Suite
  </text>
</svg>`;
}

export function downloadSpecimenSvg(filename: string, palette: SpecimenPaletteData): void {
  const svgContent = generateSpecimenSvg(palette);
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
