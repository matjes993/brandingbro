/**
 * Color manipulation utilities
 */

/**
 * Convert hex to RGB
 */
export function hexToRGB(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Calculate relative luminance (WCAG)
 */
export function luminance(hex: string): number {
  const { r, g, b } = hexToRGB(hex);
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors (WCAG)
 */
export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast meets WCAG AA (4.5:1 for normal text)
 */
export function meetsWCAG_AA(foreground: string, background: string): boolean {
  return contrastRatio(foreground, background) >= 4.5;
}

/**
 * Generate a tint (lighter version) of a color
 */
export function tint(hex: string, factor: number): string {
  const { r, g, b } = hexToRGB(hex);
  return rgbToHex(
    r + (255 - r) * factor,
    g + (255 - g) * factor,
    b + (255 - b) * factor
  );
}

/**
 * Generate a shade (darker version) of a color
 */
export function shade(hex: string, factor: number): string {
  const { r, g, b } = hexToRGB(hex);
  return rgbToHex(r * (1 - factor), g * (1 - factor), b * (1 - factor));
}

/**
 * Generate a full color scale from a base color
 */
export function generateScale(
  baseHex: string
): Record<string, string> {
  return {
    "50": tint(baseHex, 0.95),
    "100": tint(baseHex, 0.9),
    "200": tint(baseHex, 0.75),
    "300": tint(baseHex, 0.6),
    "400": tint(baseHex, 0.3),
    "500": baseHex,
    "600": shade(baseHex, 0.1),
    "700": shade(baseHex, 0.25),
    "800": shade(baseHex, 0.4),
    "900": shade(baseHex, 0.55),
    "950": shade(baseHex, 0.7),
  };
}
