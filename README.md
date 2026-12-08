<div align="center">

# `@analogouscolor/dtcg-tailwind-exporter`

<a href="./LICENSE"><img src="./assets/badges/license-mit.svg" alt="License: MIT" /></a>
<a href="#"><img src="./assets/badges/zero-deps.svg" alt="Zero Dependencies" /></a>
<a href="https://analogouscolor.com/palette-exporter"><img src="./assets/badges/spec.svg" alt="Formats: DTCG · Tailwind v4 · ASE · M3" /></a>

**Zero-dependency token bundler for W3C DTCG 1.0 JSON, Tailwind CSS v4 `@theme` OKLCH, Material 3 (Jetpack Compose &amp; Flutter), 1200&times;675 SVG Specimen Cards, and Adobe Swatch Exchange (`.ASE`) binaries.**

[Open Palette Exporter Pro](https://analogouscolor.com/palette-exporter) &bull; [Design Tokens Studio](https://analogouscolor.com/design-tokens)

</div>

---

### Quick Usage

```ts
import {
  toW3cDtcgJson,
  toTailwindV4ThemeCss,
  createAseBinary,
  generateSpecimenSvg,
} from '@analogouscolor/dtcg-tailwind-exporter';

const palette = ['#283618', '#606C38', '#DDA15E', '#BC6C25', '#FEFAE0'];
const dtcg = toW3cDtcgJson(palette, 'moss');
const css = toTailwindV4ThemeCss(palette, 'moss');
const aseBytes = createAseBinary([{ title: 'Kyoto Moss', colors: palette }]);
const svgCard = generateSpecimenSvg({ title: 'Kyoto Moss', colors: palette });
```

### Supported Export Formats &amp; Why Oklab Stabilization Matters

| Target System | Output Spec | Solved Developer Pain Point |
| :--- | :--- | :--- |
| **Tailwind CSS v4** | `@theme { --color-*: oklch(...); }` | Avoids naive uniform-OKLCH yellow muddiness &amp; drop-in `@theme` drift. |
| **W3C DTCG 1.0** | `$type: "color"`, `$value`, `$extensions` | Interoperable design-token JSON ready for Style Dictionary &amp; CI diffs. |
| **Jetpack Compose &amp; Flutter** | `lightColorScheme` / `ColorScheme` | Native Material 3 Expressive mobile color tokens for Android &amp; iOS. |
| **Adobe Swatch Exchange** | Binary `.ASE` (UTF-16BE + RGB Float32) | Direct import into Adobe Photoshop, Illustrator, and InDesign panels. |
| **Vector SVG Specimen** | `1200×675` WCAG-annotated SVG card | Instant contrast-verified pitch decks &amp; design system documentation. |

### Backing Research ([Chromatica Journal](https://analogouscolor.com/journal))

* [Engineering 11-Step Perceptual OKLAB Shade Ramps for Tailwind CSS](https://analogouscolor.com/journal/engineering-11-step-perceptual-oklab-shade-ramps-for-tailwind-css-systems)
* [Why Modern Design Systems Are Migrating from HSL to OKLCH](https://analogouscolor.com/journal/why-modern-design-systems-are-migrating-from-hsl-to-oklch)
* [2027 Color Trends &amp; OKLCH Photometric Forecast Dataset](https://analogouscolor.com/journal/2027-color-trends-and-oklch-design-palettes)
* [Open Token &amp; Benchmark Archive (`chromatica-research`)](https://github.com/AnalogousColors/chromatica-research)

### Verification

```bash
npm test
npm run typecheck
```
