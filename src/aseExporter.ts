/**
 * aseExporter.ts - Adobe Swatch Exchange (.ASE) Binary Generation Engine
 * 
 * Compliant with Adobe Swatch Exchange binary specification for
 * Adobe Photoshop, Adobe Illustrator, and Adobe InDesign (CC / CS6+).
 */

import { hexToRgb, getColorName } from './colorMath.ts';

export interface AseColorItem {
  hex: string;
  name?: string;
}

export interface AsePaletteItem {
  title: string;
  colors: (string | AseColorItem)[];
}

/**
 * Creates an Adobe Swatch Exchange (.ASE) binary buffer from one or multiple palettes.
 */
export function createAseBinary(palettes: AsePaletteItem[]): Uint8Array {
  // Normalize palettes structure
  const normalizedPalettes = palettes.map(p => ({
    title: p.title || 'Harmonic Palette',
    colors: p.colors.map((c, idx) => {
      if (typeof c === 'string') {
        return { hex: c, name: getColorName(c) };
      }
      return { hex: c.hex, name: c.name || getColorName(c.hex) };
    })
  }));

  // Calculate total buffer size
  let totalBytes = 12; // Header: "ASEF" (4) + Version (4) + Block count (4)
  let blockCount = 0;

  normalizedPalettes.forEach(pal => {
    // Group start block
    const groupName = pal.title;
    totalBytes += 2 + 4 + 2 + (groupName.length + 1) * 2;
    blockCount++;

    // Color blocks inside group
    pal.colors.forEach(col => {
      const colName = col.name;
      totalBytes += 2 + 4 + 2 + (colName.length + 1) * 2 + 4 + 12 + 2;
      blockCount++;
    });

    // Group end block
    totalBytes += 2 + 4;
    blockCount++;
  });

  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  let offset = 0;

  // 1. Magic signature "ASEF"
  view.setUint8(offset++, 0x41); // 'A'
  view.setUint8(offset++, 0x53); // 'S'
  view.setUint8(offset++, 0x45); // 'E'
  view.setUint8(offset++, 0x46); // 'F'

  // 2. Version 1.0 (uint16 major, uint16 minor)
  view.setUint16(offset, 1, false); offset += 2;
  view.setUint16(offset, 0, false); offset += 2;

  // 3. Block count (uint32)
  view.setUint32(offset, blockCount, false); offset += 4;

  // 4. Encode blocks
  normalizedPalettes.forEach(pal => {
    const groupName = pal.title;

    // Group Start Block (0xC001)
    view.setUint16(offset, 0xC001, false); offset += 2;
    const groupBodyLen = 2 + (groupName.length + 1) * 2;
    view.setUint32(offset, groupBodyLen, false); offset += 4;
    view.setUint16(offset, groupName.length + 1, false); offset += 2;
    for (let i = 0; i < groupName.length; i++) {
      view.setUint16(offset, groupName.charCodeAt(i), false);
      offset += 2;
    }
    view.setUint16(offset, 0x0000, false); offset += 2; // Null terminator

    // Color Entry Blocks (0x0001)
    pal.colors.forEach(col => {
      const colName = col.name;
      view.setUint16(offset, 0x0001, false); offset += 2;

      const colBodyLen = 2 + (colName.length + 1) * 2 + 4 + 12 + 2;
      view.setUint32(offset, colBodyLen, false); offset += 4;

      // Color Name UTF-16BE
      view.setUint16(offset, colName.length + 1, false); offset += 2;
      for (let i = 0; i < colName.length; i++) {
        view.setUint16(offset, colName.charCodeAt(i), false);
        offset += 2;
      }
      view.setUint16(offset, 0x0000, false); offset += 2; // Null terminator

      // Color Model "RGB "
      view.setUint8(offset++, 0x52); // 'R'
      view.setUint8(offset++, 0x47); // 'G'
      view.setUint8(offset++, 0x42); // 'B'
      view.setUint8(offset++, 0x20); // ' '

      // RGB 32-bit floats (0.0 - 1.0)
      const rgb = hexToRgb(col.hex) || { r: 0, g: 0, b: 0 };
      const r = Math.max(0, Math.min(1, rgb.r / 255));
      const g = Math.max(0, Math.min(1, rgb.g / 255));
      const b = Math.max(0, Math.min(1, rgb.b / 255));

      view.setFloat32(offset, r, false); offset += 4;
      view.setFloat32(offset, g, false); offset += 4;
      view.setFloat32(offset, b, false); offset += 4;

      // Color Type: 0 = Global (Linked swatch in Adobe Creative Cloud)
      view.setUint16(offset, 0, false); offset += 2;
    });

    // Group End Block (0xC002)
    view.setUint16(offset, 0xC002, false); offset += 2;
    view.setUint32(offset, 0, false); offset += 4;
  });

  return new Uint8Array(buffer);
}

/**
 * Convenience helper to download an ASE file directly in the browser.
 */
export function downloadAseFile(filename: string, palettes: AsePaletteItem[]): void {
  const binary = createAseBinary(palettes);
  const blob = new Blob([binary as unknown as BlobPart], { type: 'application/vnd.adobe.ase' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.ase') ? filename : `${filename}.ase`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
