/**
 * SVG processing utilities
 */

/**
 * Basic SVG cleanup — removes unnecessary attributes and whitespace
 */
export function cleanSVG(svg: string): string {
  return svg
    .replace(/<!--[\s\S]*?-->/g, "") // Remove comments
    .replace(/\s+/g, " ") // Collapse whitespace
    .replace(/>\s+</g, "><") // Remove space between tags
    .trim();
}

/**
 * Ensure SVG has proper xmlns attribute
 */
export function ensureValidSVG(svg: string): string {
  if (!svg.includes("xmlns=")) {
    svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return svg;
}

/**
 * Extract viewBox dimensions from SVG
 */
export function getViewBox(
  svg: string
): { x: number; y: number; w: number; h: number } | null {
  const match = svg.match(/viewBox="([^"]+)"/);
  if (!match) return null;

  const [x, y, w, h] = match[1].split(/\s+/).map(Number);
  return { x, y, w, h };
}

/**
 * Create SVG color variations
 */
export function createColorVariation(
  svg: string,
  fillColor: string,
  textColor: string
): string {
  // This is a simplified version — production would use proper SVG DOM manipulation
  return svg
    .replace(/fill="[^"]*"/g, `fill="${fillColor}"`)
    .replace(
      /fill="[^"]*"([^>]*>[\s\S]*?<\/text>)/g,
      `fill="${textColor}"$1`
    );
}
