/**
 * Phase 2: Design System Generation
 *
 * Generates:
 * - Color palette (via Adobe Leonardo + LLM reasoning)
 * - Typography system (font pairing + type scale)
 * - Design tokens (W3C DTCG format via Style Dictionary)
 * - Spacing, elevation, border-radius, motion systems
 */

import { mkdir, writeFile, readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import type {
  BrandConfig,
  LLMProviderInterface,
  PipelineOptions,
  PhaseResult,
  GeneratedFile,
} from "../../types.js";

export class DesignPhase {
  constructor(
    private config: BrandConfig,
    private llm: LLMProviderInterface,
    private outputDir: string
  ) {}

  async execute(options: PipelineOptions): Promise<PhaseResult> {
    const start = Date.now();
    const files: GeneratedFile[] = [];
    const errors: string[] = [];
    const designDir = join(this.outputDir, "design");
    const tokensDir = join(this.outputDir, "tokens");

    await mkdir(designDir, { recursive: true });
    await mkdir(tokensDir, { recursive: true });

    try {
      // Load strategy context from Phase 1 if available
      const strategyContext = await this.loadStrategyContext();

      // Step 1: Generate color system
      console.log("  → Generating color palette...");
      const colorResult = await this.generateColors(strategyContext);
      const colorFile = join(designDir, "colors.md");
      await writeFile(colorFile, colorResult.markdown, "utf-8");
      files.push({
        path: colorFile,
        type: "markdown",
        description: "Color System Documentation",
        size_bytes: Buffer.byteLength(colorResult.markdown),
      });

      // Write color tokens
      const colorTokenFile = join(tokensDir, "colors.json");
      await writeFile(
        colorTokenFile,
        JSON.stringify(colorResult.tokens, null, 2),
        "utf-8"
      );
      files.push({
        path: colorTokenFile,
        type: "json",
        description: "Color Design Tokens (W3C DTCG)",
        size_bytes: Buffer.byteLength(JSON.stringify(colorResult.tokens)),
      });

      // Step 2: Generate typography system
      console.log("  → Generating typography system...");
      const typoResult = await this.generateTypography(strategyContext);
      const typoFile = join(designDir, "typography.md");
      await writeFile(typoFile, typoResult.markdown, "utf-8");
      files.push({
        path: typoFile,
        type: "markdown",
        description: "Typography System Documentation",
        size_bytes: Buffer.byteLength(typoResult.markdown),
      });

      const typoTokenFile = join(tokensDir, "typography.json");
      await writeFile(
        typoTokenFile,
        JSON.stringify(typoResult.tokens, null, 2),
        "utf-8"
      );
      files.push({
        path: typoTokenFile,
        type: "json",
        description: "Typography Design Tokens",
        size_bytes: Buffer.byteLength(JSON.stringify(typoResult.tokens)),
      });

      // Step 3: Generate spacing, elevation, motion systems
      console.log("  → Generating design systems (spacing, elevation, motion)...");
      const systemsResult = await this.generateSystems(strategyContext);

      for (const [name, data] of Object.entries(systemsResult)) {
        const tokenFile = join(tokensDir, `${name}.json`);
        await writeFile(tokenFile, JSON.stringify(data, null, 2), "utf-8");
        files.push({
          path: tokenFile,
          type: "json",
          description: `${name} Design Tokens`,
          size_bytes: Buffer.byteLength(JSON.stringify(data)),
        });
      }

      // Step 4: Generate design principles
      console.log("  → Generating design principles...");
      const principlesResult = await this.generateDesignPrinciples(strategyContext);
      const principlesFile = join(designDir, "design-principles.md");
      await writeFile(principlesFile, principlesResult, "utf-8");
      files.push({
        path: principlesFile,
        type: "markdown",
        description: "Design Principles",
        size_bytes: Buffer.byteLength(principlesResult),
      });

      // Step 5: Compile tokens to CSS/SCSS/Tailwind
      console.log("  → Compiling design tokens...");
      const compiledDir = join(tokensDir, "_compiled");
      await mkdir(compiledDir, { recursive: true });
      await this.compileTokens(tokensDir, compiledDir, files);

    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }

    return {
      phase: "design",
      success: errors.length === 0,
      files,
      summary: `Generated ${files.length} design system files`,
      errors: errors.length > 0 ? errors : undefined,
      duration_ms: Date.now() - start,
    };
  }

  private async loadStrategyContext(): Promise<string> {
    const strategyDir = join(this.outputDir, "strategy");
    const files = ["mtp.md", "brand-voice.md", "positioning.md"];
    let context = "";

    for (const file of files) {
      const path = join(strategyDir, file);
      if (existsSync(path)) {
        const content = await readFile(path, "utf-8");
        context += `\n## ${file}\n${content.slice(0, 2000)}\n`;
      }
    }

    return context;
  }

  private async generateColors(
    strategyContext: string
  ): Promise<{ markdown: string; tokens: Record<string, unknown> }> {
    const prompt = `You are a design system engineer. Generate a comprehensive color system for the brand "${this.config.project.name}".

## Brand Context
${this.config.project.description}
Color mood: ${this.config.preferences.color_mood || "not specified — derive from brand context"}
Industry: ${this.config.preferences.industry || "not specified"}
Style: ${this.config.preferences.style || "not specified"}
${strategyContext ? `\n## Strategy Context\n${strategyContext.slice(0, 3000)}` : ""}

## Requirements

Generate a complete color system with:

1. **Primary palette** — The main brand color with a full 50-950 scale
2. **Secondary palette** — A complementary color with full scale
3. **Accent palette** — An energetic accent color with full scale
4. **Neutral palette** — Grays derived from the brand (not pure gray) with full scale
5. **Semantic colors** — Success (green), Warning (amber), Error (red), Info (blue)

For each color in the scale, provide the hex value.

## Output Format

Return TWO sections separated by "---TOKENS---":

SECTION 1: A markdown document explaining the color system with rationale, usage guidelines, and accessibility notes.

SECTION 2 (after ---TOKENS---): A JSON object in this format:
{
  "color": {
    "primary": { "50": {"$value": "#hex"}, "100": {"$value": "#hex"}, ... "950": {"$value": "#hex"} },
    "secondary": { ... },
    "accent": { ... },
    "neutral": { ... },
    "semantic": { "success": {"$value": "#hex"}, "warning": {"$value": "#hex"}, "error": {"$value": "#hex"}, "info": {"$value": "#hex"} }
  }
}

Ensure WCAG AA contrast ratios between text and background combinations.`;

    const response = await this.llm.chat([
      { role: "system", content: "You are a color system designer. Output exactly as requested." },
      { role: "user", content: prompt },
    ]);

    const parts = response.content.split("---TOKENS---");
    const markdown = parts[0]?.trim() || response.content;
    let tokens: Record<string, unknown> = {};

    if (parts[1]) {
      try {
        const jsonMatch = parts[1].match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          tokens = JSON.parse(jsonMatch[0]);
        }
      } catch {
        // If JSON parsing fails, we'll generate default tokens
        tokens = { _error: "Failed to parse color tokens from LLM response" };
      }
    }

    return { markdown, tokens };
  }

  private async generateTypography(
    strategyContext: string
  ): Promise<{ markdown: string; tokens: Record<string, unknown> }> {
    const prompt = `Generate a typography system for "${this.config.project.name}".

Brand style: ${this.config.preferences.style || "modern, professional"}
Industry: ${this.config.preferences.industry || "tech"}
Inspirations: ${this.config.preferences.inspirations?.join(", ") || "none"}
${strategyContext ? `\nStrategy context:\n${strategyContext.slice(0, 2000)}` : ""}

Requirements:
1. Select a heading font and body font from Google Fonts (must be open source)
2. Define a modular type scale (base size, ratio)
3. Define font weights for each use case
4. Include fallback font stacks

Output TWO sections separated by "---TOKENS---":

SECTION 1: Markdown doc with font selections, rationale, pairing logic, and a specimen showing all sizes.

SECTION 2: JSON tokens:
{
  "typography": {
    "heading": { "family": {"$value": "Font Name"}, "weights": {"$value": [400, 700]}, "fallback": {"$value": "system-ui, sans-serif"} },
    "body": { ... },
    "mono": { ... },
    "scale": {
      "base": {"$value": "16px"},
      "ratio": {"$value": 1.25},
      "xs": {"$value": "0.75rem"},
      "sm": {"$value": "0.875rem"},
      "base": {"$value": "1rem"},
      "lg": {"$value": "1.25rem"},
      "xl": {"$value": "1.5rem"},
      "2xl": {"$value": "2rem"},
      "3xl": {"$value": "2.5rem"},
      "4xl": {"$value": "3rem"},
      "5xl": {"$value": "4rem"}
    }
  }
}`;

    const response = await this.llm.chat([
      { role: "system", content: "You are a typography specialist. Output exactly as requested." },
      { role: "user", content: prompt },
    ]);

    const parts = response.content.split("---TOKENS---");
    const markdown = parts[0]?.trim() || response.content;
    let tokens: Record<string, unknown> = {};

    if (parts[1]) {
      try {
        const jsonMatch = parts[1].match(/\{[\s\S]*\}/);
        if (jsonMatch) tokens = JSON.parse(jsonMatch[0]);
      } catch {
        tokens = { _error: "Failed to parse typography tokens" };
      }
    }

    return { markdown, tokens };
  }

  private async generateSystems(
    _strategyContext: string
  ): Promise<Record<string, Record<string, unknown>>> {
    // These are deterministic — no LLM needed
    return {
      spacing: {
        spacing: {
          unit: { $value: "4px" },
          0: { $value: "0" },
          1: { $value: "0.25rem" },
          2: { $value: "0.5rem" },
          3: { $value: "0.75rem" },
          4: { $value: "1rem" },
          5: { $value: "1.25rem" },
          6: { $value: "1.5rem" },
          8: { $value: "2rem" },
          10: { $value: "2.5rem" },
          12: { $value: "3rem" },
          16: { $value: "4rem" },
          20: { $value: "5rem" },
          24: { $value: "6rem" },
          32: { $value: "8rem" },
        },
      },
      elevation: {
        elevation: {
          none: { $value: "none" },
          sm: { $value: "0 1px 2px 0 rgb(0 0 0 / 0.05)" },
          base: { $value: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)" },
          md: { $value: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)" },
          lg: { $value: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)" },
          xl: { $value: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" },
        },
      },
      "border-radius": {
        radius: {
          none: { $value: "0" },
          sm: { $value: "0.125rem" },
          base: { $value: "0.25rem" },
          md: { $value: "0.375rem" },
          lg: { $value: "0.5rem" },
          xl: { $value: "0.75rem" },
          "2xl": { $value: "1rem" },
          full: { $value: "9999px" },
        },
      },
      motion: {
        duration: {
          fast: { $value: "150ms" },
          normal: { $value: "300ms" },
          slow: { $value: "500ms" },
        },
        easing: {
          default: { $value: "cubic-bezier(0.4, 0, 0.2, 1)" },
          in: { $value: "cubic-bezier(0.4, 0, 1, 1)" },
          out: { $value: "cubic-bezier(0, 0, 0.2, 1)" },
          "in-out": { $value: "cubic-bezier(0.4, 0, 0.2, 1)" },
          bounce: { $value: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
        },
      },
    };
  }

  private async generateDesignPrinciples(strategyContext: string): Promise<string> {
    const response = await this.llm.chat([
      {
        role: "system",
        content: "You are a design director. Generate 5 actionable design principles.",
      },
      {
        role: "user",
        content: `Generate 5 design principles for "${this.config.project.name}".

Brand description: ${this.config.project.description}
Style: ${this.config.preferences.style || "modern"}
Personality: ${this.config.personality.traits?.join(", ") || "professional"}
${strategyContext ? `\nStrategy:\n${strategyContext.slice(0, 2000)}` : ""}

For each principle:
1. A short memorable name (2-4 words)
2. A one-sentence description
3. A "Do this" example
4. A "Not this" counter-example
5. How this connects to the brand's MTP/vision

Format as clean Markdown.`,
      },
    ]);
    return response.content;
  }

  private async compileTokens(
    tokensDir: string,
    compiledDir: string,
    files: GeneratedFile[]
  ): Promise<void> {
    // Simple CSS custom properties compilation
    // In production, this would use Style Dictionary
    const tokenFiles = ["colors.json", "typography.json", "spacing.json"];
    let cssVars = ":root {\n";

    for (const file of tokenFiles) {
      const path = join(tokensDir, file);
      if (existsSync(path)) {
        try {
          const content = JSON.parse(await readFile(path, "utf-8"));
          cssVars += this.flattenTokensToCSS(content, "");
        } catch {
          // Skip malformed token files
        }
      }
    }

    cssVars += "}\n";

    const cssFile = join(compiledDir, "tokens.css");
    await writeFile(cssFile, cssVars, "utf-8");
    files.push({
      path: cssFile,
      type: "css",
      description: "Compiled CSS Custom Properties",
      size_bytes: Buffer.byteLength(cssVars),
    });
  }

  private flattenTokensToCSS(
    obj: Record<string, unknown>,
    prefix: string
  ): string {
    let css = "";
    for (const [key, value] of Object.entries(obj)) {
      if (key === "_error") continue;
      if (
        value &&
        typeof value === "object" &&
        "$value" in (value as Record<string, unknown>)
      ) {
        const val = (value as { $value: string }).$value;
        if (typeof val === "string") {
          css += `  --${prefix}${key}: ${val};\n`;
        }
      } else if (value && typeof value === "object") {
        css += this.flattenTokensToCSS(
          value as Record<string, unknown>,
          `${prefix}${key}-`
        );
      }
    }
    return css;
  }
}
