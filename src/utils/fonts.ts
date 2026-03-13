/**
 * Font utilities — Google Fonts integration
 */

const GOOGLE_FONTS_CSS_URL = "https://fonts.googleapis.com/css2";

/**
 * Generate a Google Fonts import URL
 */
export function googleFontsURL(
  families: { family: string; weights: number[] }[]
): string {
  const params = families
    .map((f) => {
      const family = f.family.replace(/\s+/g, "+");
      const weights = f.weights.sort().join(";");
      return `family=${family}:wght@${weights}`;
    })
    .join("&");

  return `${GOOGLE_FONTS_CSS_URL}?${params}&display=swap`;
}

/**
 * Generate CSS @import statement for Google Fonts
 */
export function googleFontsImport(
  families: { family: string; weights: number[] }[]
): string {
  return `@import url('${googleFontsURL(families)}');`;
}

/**
 * Common font pairing suggestions based on style
 */
export const FONT_PAIRINGS: Record<
  string,
  { heading: string; body: string; mono: string }
> = {
  modern: {
    heading: "Inter",
    body: "Inter",
    mono: "JetBrains Mono",
  },
  elegant: {
    heading: "Playfair Display",
    body: "Source Sans 3",
    mono: "Source Code Pro",
  },
  bold: {
    heading: "Space Grotesk",
    body: "DM Sans",
    mono: "DM Mono",
  },
  technical: {
    heading: "IBM Plex Sans",
    body: "IBM Plex Sans",
    mono: "IBM Plex Mono",
  },
  friendly: {
    heading: "Nunito",
    body: "Open Sans",
    mono: "Fira Code",
  },
  minimal: {
    heading: "Outfit",
    body: "Work Sans",
    mono: "JetBrains Mono",
  },
};
