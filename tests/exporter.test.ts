import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toW3cDtcgJson,
  toTailwindV4ThemeCss,
  generateJetpackComposeM3Code,
  generateFlutterM3Code,
  generateSpecimenSvg,
  createAseBinary,
} from '../src/index.ts';

const SAMPLE = ['#283618', '#606C38', '#DDA15E', '#BC6C25', '#FEFAE0'];

test('W3C DTCG 1.0 JSON & Tailwind CSS v4 @theme generation', () => {
  const dtcg = toW3cDtcgJson(SAMPLE, 'moss') as { color: Record<string, { $type: string; $value: string }> };
  assert.equal(dtcg.color['moss-1'].$type, 'color');
  assert.equal(dtcg.color['moss-1'].$value, '#283618');

  const css = toTailwindV4ThemeCss(SAMPLE, 'moss');
  assert.ok(css.startsWith('@theme {'));
  assert.ok(css.includes('--color-moss-1: oklch('));
});

test('Material 3 Compose & Flutter token code generators', () => {
  const compose = generateJetpackComposeM3Code(SAMPLE, 'MossTheme');
  assert.ok(compose.includes('lightColorScheme('));
  assert.ok(compose.includes('darkColorScheme('));

  const flutter = generateFlutterM3Code(SAMPLE, 'MossPalette');
  assert.ok(flutter.includes('static const ColorScheme lightColorScheme = ColorScheme('));
  assert.ok(flutter.includes('Brightness.light'));
});

test('SVG Specimen card and Adobe ASE binary header', () => {
  const svg = generateSpecimenSvg({ title: 'Kyoto Moss', colors: SAMPLE });
  assert.ok(svg.includes('<svg') && svg.includes('#283618'));

  const ase = createAseBinary([{ title: 'Kyoto Moss', colors: SAMPLE }]);
  assert.equal(String.fromCharCode(ase[0], ase[1], ase[2], ase[3]), 'ASEF');
  assert.ok(ase.byteLength > 24);
});
