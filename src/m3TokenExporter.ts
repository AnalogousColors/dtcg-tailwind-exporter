// src/utils/m3TokenExporter.ts - Material 3 Expressive (Android 17 / ColorOS 17) & Flutter Token Engine

export interface M3TonalPalette {
  tone100: string;
  tone98: string;
  tone95: string;
  tone92: string;
  tone90: string;
  tone80: string;
  tone70: string;
  tone60: string;
  tone50: string;
  tone40: string;
  tone30: string;
  tone20: string;
  tone17: string;
  tone12: string;
  tone10: string;
  tone6: string;
  tone4: string;
  tone0: string;
}

export interface M3ColorSchemeValues {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  surfaceContainerHighest: string;
  surfaceContainerHigh: string;
  surfaceContainer: string;
  surfaceContainerLow: string;
  surfaceContainerLowest: string;
}

export interface M3FullScheme {
  light: M3ColorSchemeValues;
  dark: M3ColorSchemeValues;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const num = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16) || 0;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;
  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rNorm: h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0); break;
      case gNorm: h = (bNorm - rNorm) / d + 2; break;
      case bNorm: h = (rNorm - gNorm) / d + 4; break;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hNorm = (h % 360) / 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;

  if (sNorm === 0) {
    const val = Math.round(lNorm * 255);
    return [val, val, val];
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tNorm = t;
    if (tNorm < 0) tNorm += 1;
    if (tNorm > 1) tNorm -= 1;
    if (tNorm < 1 / 6) return p + (q - p) * 6 * tNorm;
    if (tNorm < 1 / 2) return q;
    if (tNorm < 2 / 3) return p + (q - p) * (2 / 3 - tNorm) * 6;
    return p;
  };

  const q = lNorm < 0.5 ? lNorm * (1 + sNorm) : lNorm + sNorm - lNorm * sNorm;
  const p = 2 * lNorm - q;
  const r = Math.round(hue2rgb(p, q, hNorm + 1 / 3) * 255);
  const g = Math.round(hue2rgb(p, q, hNorm) * 255);
  const b = Math.round(hue2rgb(p, q, hNorm - 1 / 3) * 255);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hslToHex(h: number, s: number, l: number): string {
  const [r, g, b] = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

/**
 * Generate full 13-step Material 3 Tonal Palette for a given seed color
 */
export function getM3TonalPalette(hex: string, chromaDampen = 1): M3TonalPalette {
  const [h, s] = hexToHsl(hex);
  const activeS = Math.min(100, Math.max(12, s * chromaDampen));

  return {
    tone100: '#FFFFFF',
    tone98: hslToHex(h, activeS * 0.25, 98),
    tone95: hslToHex(h, activeS * 0.45, 95),
    tone92: hslToHex(h, activeS * 0.55, 92),
    tone90: hslToHex(h, activeS * 0.65, 90),
    tone80: hslToHex(h, activeS * 0.85, 80),
    tone70: hslToHex(h, activeS * 0.95, 70),
    tone60: hslToHex(h, activeS, 60),
    tone50: hslToHex(h, activeS, 50),
    tone40: hslToHex(h, activeS, 40),
    tone30: hslToHex(h, activeS * 0.85, 30),
    tone20: hslToHex(h, activeS * 0.70, 20),
    tone17: hslToHex(h, activeS * 0.35, 17),
    tone12: hslToHex(h, activeS * 0.30, 12),
    tone10: hslToHex(h, activeS * 0.55, 10),
    tone6: hslToHex(h, activeS * 0.20, 6),
    tone4: hslToHex(h, activeS * 0.15, 4),
    tone0: '#000000',
  };
}

/**
 * Derives full Material 3 lightColorScheme and darkColorScheme from active analogous palette colors
 */
export function generateM3ColorScheme(palette: string[]): M3FullScheme {
  const p1 = palette[0] || '#6750A4';
  const p2 = palette[1] || palette[0] || '#625B71';
  const p3 = palette[2] || palette[1] || palette[0] || '#7D5260';

  const primaryTones = getM3TonalPalette(p1, 1.0);
  const secondaryTones = getM3TonalPalette(p2, 0.65);
  const tertiaryTones = getM3TonalPalette(p3, 0.75);
  const neutralTones = getM3TonalPalette(p1, 0.12);
  const neutralVariantTones = getM3TonalPalette(p1, 0.22);

  const light: M3ColorSchemeValues = {
    primary: primaryTones.tone40,
    onPrimary: primaryTones.tone100,
    primaryContainer: primaryTones.tone90,
    onPrimaryContainer: primaryTones.tone10,

    secondary: secondaryTones.tone40,
    onSecondary: secondaryTones.tone100,
    secondaryContainer: secondaryTones.tone90,
    onSecondaryContainer: secondaryTones.tone10,

    tertiary: tertiaryTones.tone40,
    onTertiary: tertiaryTones.tone100,
    tertiaryContainer: tertiaryTones.tone90,
    onTertiaryContainer: tertiaryTones.tone10,

    background: neutralTones.tone98,
    onBackground: neutralTones.tone10,
    surface: neutralTones.tone98,
    onSurface: neutralTones.tone10,
    surfaceVariant: neutralVariantTones.tone90,
    onSurfaceVariant: neutralVariantTones.tone30,

    outline: neutralVariantTones.tone50,
    outlineVariant: neutralVariantTones.tone80,

    surfaceContainerHighest: neutralTones.tone90,
    surfaceContainerHigh: neutralTones.tone92,
    surfaceContainer: neutralTones.tone95,
    surfaceContainerLow: neutralTones.tone98,
    surfaceContainerLowest: '#FFFFFF',
  };

  const dark: M3ColorSchemeValues = {
    primary: primaryTones.tone80,
    onPrimary: primaryTones.tone20,
    primaryContainer: primaryTones.tone30,
    onPrimaryContainer: primaryTones.tone90,

    secondary: secondaryTones.tone80,
    onSecondary: secondaryTones.tone20,
    secondaryContainer: secondaryTones.tone30,
    onSecondaryContainer: secondaryTones.tone90,

    tertiary: tertiaryTones.tone80,
    onTertiary: tertiaryTones.tone20,
    tertiaryContainer: tertiaryTones.tone30,
    onTertiaryContainer: tertiaryTones.tone90,

    background: neutralTones.tone6,
    onBackground: neutralTones.tone90,
    surface: neutralTones.tone6,
    onSurface: neutralTones.tone90,
    surfaceVariant: neutralVariantTones.tone30,
    onSurfaceVariant: neutralVariantTones.tone80,

    outline: neutralVariantTones.tone60,
    outlineVariant: neutralVariantTones.tone30,

    surfaceContainerHighest: neutralTones.tone20,
    surfaceContainerHigh: neutralTones.tone17,
    surfaceContainer: neutralTones.tone12,
    surfaceContainerLow: neutralTones.tone10,
    surfaceContainerLowest: neutralTones.tone4,
  };

  return { light, dark };
}

/**
 * Format hexadecimal for Jetpack Compose (0xFFRRGGBB)
 */
function toComposeColor(hex: string): string {
  return `Color(0xFF${hex.replace('#', '').toUpperCase()})`;
}

/**
 * Generates Android Jetpack Compose Material 3 Expressive Kotlin Code
 */
export function generateJetpackComposeM3Code(colors: string[], themeName = 'AnalogousTheme'): string {
  const scheme = generateM3ColorScheme(colors);

  return `// Material 3 Expressive (Android 17 / ColorOS 17) Color Schemes
// Generated by Analogous Colors • https://analogouscolor.com
package com.example.designsystem.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// ═══════════════════════════════════════════════════════════════
// LIGHT COLOR SCHEME
// ═══════════════════════════════════════════════════════════════
val LightColorScheme = lightColorScheme(
    primary = ${toComposeColor(scheme.light.primary)},
    onPrimary = ${toComposeColor(scheme.light.onPrimary)},
    primaryContainer = ${toComposeColor(scheme.light.primaryContainer)},
    onPrimaryContainer = ${toComposeColor(scheme.light.onPrimaryContainer)},
    secondary = ${toComposeColor(scheme.light.secondary)},
    onSecondary = ${toComposeColor(scheme.light.onSecondary)},
    secondaryContainer = ${toComposeColor(scheme.light.secondaryContainer)},
    onSecondaryContainer = ${toComposeColor(scheme.light.onSecondaryContainer)},
    tertiary = ${toComposeColor(scheme.light.tertiary)},
    onTertiary = ${toComposeColor(scheme.light.onTertiary)},
    tertiaryContainer = ${toComposeColor(scheme.light.tertiaryContainer)},
    onTertiaryContainer = ${toComposeColor(scheme.light.onTertiaryContainer)},
    background = ${toComposeColor(scheme.light.background)},
    onBackground = ${toComposeColor(scheme.light.onBackground)},
    surface = ${toComposeColor(scheme.light.surface)},
    onSurface = ${toComposeColor(scheme.light.onSurface)},
    surfaceVariant = ${toComposeColor(scheme.light.surfaceVariant)},
    onSurfaceVariant = ${toComposeColor(scheme.light.onSurfaceVariant)},
    outline = ${toComposeColor(scheme.light.outline)},
    outlineVariant = ${toComposeColor(scheme.light.outlineVariant)},
    surfaceContainerHighest = ${toComposeColor(scheme.light.surfaceContainerHighest)},
    surfaceContainerHigh = ${toComposeColor(scheme.light.surfaceContainerHigh)},
    surfaceContainer = ${toComposeColor(scheme.light.surfaceContainer)},
    surfaceContainerLow = ${toComposeColor(scheme.light.surfaceContainerLow)},
    surfaceContainerLowest = ${toComposeColor(scheme.light.surfaceContainerLowest)}
)

// ═══════════════════════════════════════════════════════════════
// DARK COLOR SCHEME
// ═══════════════════════════════════════════════════════════════
val DarkColorScheme = darkColorScheme(
    primary = ${toComposeColor(scheme.dark.primary)},
    onPrimary = ${toComposeColor(scheme.dark.onPrimary)},
    primaryContainer = ${toComposeColor(scheme.dark.primaryContainer)},
    onPrimaryContainer = ${toComposeColor(scheme.dark.onPrimaryContainer)},
    secondary = ${toComposeColor(scheme.dark.secondary)},
    onSecondary = ${toComposeColor(scheme.dark.onSecondary)},
    secondaryContainer = ${toComposeColor(scheme.dark.secondaryContainer)},
    onSecondaryContainer = ${toComposeColor(scheme.dark.onSecondaryContainer)},
    tertiary = ${toComposeColor(scheme.dark.tertiary)},
    onTertiary = ${toComposeColor(scheme.dark.onTertiary)},
    tertiaryContainer = ${toComposeColor(scheme.dark.tertiaryContainer)},
    onTertiaryContainer = ${toComposeColor(scheme.dark.onTertiaryContainer)},
    background = ${toComposeColor(scheme.dark.background)},
    onBackground = ${toComposeColor(scheme.dark.onBackground)},
    surface = ${toComposeColor(scheme.dark.surface)},
    onSurface = ${toComposeColor(scheme.dark.onSurface)},
    surfaceVariant = ${toComposeColor(scheme.dark.surfaceVariant)},
    onSurfaceVariant = ${toComposeColor(scheme.dark.onSurfaceVariant)},
    outline = ${toComposeColor(scheme.dark.outline)},
    outlineVariant = ${toComposeColor(scheme.dark.outlineVariant)},
    surfaceContainerHighest = ${toComposeColor(scheme.dark.surfaceContainerHighest)},
    surfaceContainerHigh = ${toComposeColor(scheme.dark.surfaceContainerHigh)},
    surfaceContainer = ${toComposeColor(scheme.dark.surfaceContainer)},
    surfaceContainerLow = ${toComposeColor(scheme.dark.surfaceContainerLow)},
    surfaceContainerLowest = ${toComposeColor(scheme.dark.surfaceContainerLowest)}
)

/**
 * Standard Jetpack Compose Material 3 Theme Wrapper
 */
@Composable
fun ${themeName}(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
`;
}

/**
 * Format hexadecimal for Flutter Dart (Color(0xFFRRGGBB))
 */
function toFlutterColor(hex: string): string {
  return `const Color(0xFF${hex.replace('#', '').toUpperCase()})`;
}

/**
 * Generates Flutter 3.x+ Material 3 ColorScheme & ThemeData Dart Code
 */
export function generateFlutterM3Code(colors: string[], className = 'AppTheme'): string {
  const scheme = generateM3ColorScheme(colors);

  return `// Material 3 Expressive (Flutter 3.x+) Color Schemes
// Generated by Analogous Colors • https://analogouscolor.com
import 'package:flutter/material.dart';

class ${className} {
  // ─────────────────────────────────────────────────────────────
  // LIGHT COLOR SCHEME
  // ─────────────────────────────────────────────────────────────
  static const ColorScheme lightColorScheme = ColorScheme(
    brightness: Brightness.light,
    primary: ${toFlutterColor(scheme.light.primary)},
    onPrimary: ${toFlutterColor(scheme.light.onPrimary)},
    primaryContainer: ${toFlutterColor(scheme.light.primaryContainer)},
    onPrimaryContainer: ${toFlutterColor(scheme.light.onPrimaryContainer)},
    secondary: ${toFlutterColor(scheme.light.secondary)},
    onSecondary: ${toFlutterColor(scheme.light.onSecondary)},
    secondaryContainer: ${toFlutterColor(scheme.light.secondaryContainer)},
    onSecondaryContainer: ${toFlutterColor(scheme.light.onSecondaryContainer)},
    tertiary: ${toFlutterColor(scheme.light.tertiary)},
    onTertiary: ${toFlutterColor(scheme.light.onTertiary)},
    tertiaryContainer: ${toFlutterColor(scheme.light.tertiaryContainer)},
    onTertiaryContainer: ${toFlutterColor(scheme.light.onTertiaryContainer)},
    error: const Color(0xFFBA1A1A),
    onError: const Color(0xFFFFFFFF),
    errorContainer: const Color(0xFFFFDAD6),
    onErrorContainer: const Color(0xFF410002),
    surface: ${toFlutterColor(scheme.light.surface)},
    onSurface: ${toFlutterColor(scheme.light.onSurface)},
    surfaceContainerHighest: ${toFlutterColor(scheme.light.surfaceContainerHighest)},
    surfaceContainerHigh: ${toFlutterColor(scheme.light.surfaceContainerHigh)},
    surfaceContainer: ${toFlutterColor(scheme.light.surfaceContainer)},
    surfaceContainerLow: ${toFlutterColor(scheme.light.surfaceContainerLow)},
    surfaceContainerLowest: ${toFlutterColor(scheme.light.surfaceContainerLowest)},
    outline: ${toFlutterColor(scheme.light.outline)},
    outlineVariant: ${toFlutterColor(scheme.light.outlineVariant)},
  );

  // ─────────────────────────────────────────────────────────────
  // DARK COLOR SCHEME
  // ─────────────────────────────────────────────────────────────
  static const ColorScheme darkColorScheme = ColorScheme(
    brightness: Brightness.dark,
    primary: ${toFlutterColor(scheme.dark.primary)},
    onPrimary: ${toFlutterColor(scheme.dark.onPrimary)},
    primaryContainer: ${toFlutterColor(scheme.dark.primaryContainer)},
    onPrimaryContainer: ${toFlutterColor(scheme.dark.onPrimaryContainer)},
    secondary: ${toFlutterColor(scheme.dark.secondary)},
    onSecondary: ${toFlutterColor(scheme.dark.onSecondary)},
    secondaryContainer: ${toFlutterColor(scheme.dark.secondaryContainer)},
    onSecondaryContainer: ${toFlutterColor(scheme.dark.onSecondaryContainer)},
    tertiary: ${toFlutterColor(scheme.dark.tertiary)},
    onTertiary: ${toFlutterColor(scheme.dark.onTertiary)},
    tertiaryContainer: ${toFlutterColor(scheme.dark.tertiaryContainer)},
    onTertiaryContainer: ${toFlutterColor(scheme.dark.onTertiaryContainer)},
    error: const Color(0xFFFFB4AB),
    onError: const Color(0xFF690005),
    errorContainer: const Color(0xFF93000A),
    onErrorContainer: const Color(0xFFFFDAD6),
    surface: ${toFlutterColor(scheme.dark.surface)},
    onSurface: ${toFlutterColor(scheme.dark.onSurface)},
    surfaceContainerHighest: ${toFlutterColor(scheme.dark.surfaceContainerHighest)},
    surfaceContainerHigh: ${toFlutterColor(scheme.dark.surfaceContainerHigh)},
    surfaceContainer: ${toFlutterColor(scheme.dark.surfaceContainer)},
    surfaceContainerLow: ${toFlutterColor(scheme.dark.surfaceContainerLow)},
    surfaceContainerLowest: ${toFlutterColor(scheme.dark.surfaceContainerLowest)},
    outline: ${toFlutterColor(scheme.dark.outline)},
    outlineVariant: ${toFlutterColor(scheme.dark.outlineVariant)},
  );

  // Ready-to-use ThemeData instances
  static ThemeData get lightTheme => ThemeData(
        useMaterial3: true,
        colorScheme: lightColorScheme,
      );

  static ThemeData get darkTheme => ThemeData(
        useMaterial3: true,
        colorScheme: darkColorScheme,
      );
}
`;
}
