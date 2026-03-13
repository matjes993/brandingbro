import { describe, it, expect } from "vitest";
import {
  hexToRGB,
  rgbToHex,
  contrastRatio,
  meetsWCAG_AA,
  generateScale,
  tint,
  shade,
} from "./color.js";

describe("Color utilities", () => {
  it("converts hex to RGB", () => {
    expect(hexToRGB("#ff0000")).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRGB("#000000")).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRGB("#ffffff")).toEqual({ r: 255, g: 255, b: 255 });
  });

  it("converts RGB to hex", () => {
    expect(rgbToHex(255, 0, 0)).toBe("#ff0000");
    expect(rgbToHex(0, 0, 0)).toBe("#000000");
  });

  it("calculates contrast ratio", () => {
    // Black on white should be 21:1
    const ratio = contrastRatio("#000000", "#ffffff");
    expect(ratio).toBeCloseTo(21, 0);
  });

  it("checks WCAG AA compliance", () => {
    expect(meetsWCAG_AA("#000000", "#ffffff")).toBe(true);
    expect(meetsWCAG_AA("#777777", "#ffffff")).toBe(false);
  });

  it("generates tints", () => {
    const result = tint("#0000ff", 0.5);
    const rgb = hexToRGB(result);
    expect(rgb.r).toBeGreaterThan(100); // Should be lighter
    expect(rgb.b).toBe(255); // Blue stays maxed
  });

  it("generates shades", () => {
    const result = shade("#0000ff", 0.5);
    const rgb = hexToRGB(result);
    expect(rgb.b).toBeLessThan(255); // Should be darker
  });

  it("generates a full color scale", () => {
    const scale = generateScale("#3b82f6");
    expect(Object.keys(scale)).toHaveLength(11);
    expect(scale["500"]).toBe("#3b82f6");
    // 50 should be much lighter than 950
    const light = hexToRGB(scale["50"]);
    const dark = hexToRGB(scale["950"]);
    expect(light.r + light.g + light.b).toBeGreaterThan(
      dark.r + dark.g + dark.b
    );
  });
});
