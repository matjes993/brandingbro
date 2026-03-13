/**
 * Phase 3: Asset Generation
 *
 * Generates:
 * - Logo suite (SVG + PNG exports)
 * - Brand patterns & textures
 * - Favicons and app icons
 * - Social media templates
 * - Print templates (business card, letterhead)
 * - Mockups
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

export class AssetsPhase {
  constructor(
    private config: BrandConfig,
    private llm: LLMProviderInterface,
    private outputDir: string
  ) {}

  async execute(options: PipelineOptions): Promise<PhaseResult> {
    const start = Date.now();
    const files: GeneratedFile[] = [];
    const errors: string[] = [];

    const assetsDir = join(this.outputDir, "assets");
    const dirs = [
      "01_logo_suite/primary",
      "01_logo_suite/variations",
      "01_logo_suite/usage",
      "02_colors",
      "03_typography/fonts",
      "04_patterns",
      "05_icons",
      "06_templates/social",
      "06_templates/print",
      "06_templates/digital",
      "07_mockups",
    ];

    for (const dir of dirs) {
      await mkdir(join(assetsDir, dir), { recursive: true });
    }

    try {
      // Load design tokens for asset generation
      const designContext = await this.loadDesignContext();

      // Step 1: Generate logo concepts via LLM
      console.log("  → Generating logo concepts...");
      const logoSVGs = await this.generateLogos(designContext);
      for (const [name, svg] of Object.entries(logoSVGs)) {
        const path = join(assetsDir, "01_logo_suite/primary", `${name}.svg`);
        await writeFile(path, svg, "utf-8");
        files.push({
          path,
          type: "svg",
          description: `Logo: ${name}`,
          size_bytes: Buffer.byteLength(svg),
        });
      }

      // Step 2: Generate brand pattern
      console.log("  → Generating brand patterns...");
      const patterns = await this.generatePatterns(designContext);
      for (const [name, svg] of Object.entries(patterns)) {
        const path = join(assetsDir, "04_patterns", `${name}.svg`);
        await writeFile(path, svg, "utf-8");
        files.push({
          path,
          type: "svg",
          description: `Pattern: ${name}`,
          size_bytes: Buffer.byteLength(svg),
        });
      }

      // Step 3: Generate social media templates
      console.log("  → Generating social media templates...");
      const socialTemplates = await this.generateSocialTemplates(designContext);
      for (const [name, svg] of Object.entries(socialTemplates)) {
        const path = join(assetsDir, "06_templates/social", `${name}.svg`);
        await writeFile(path, svg, "utf-8");
        files.push({
          path,
          type: "svg",
          description: `Social template: ${name}`,
          size_bytes: Buffer.byteLength(svg),
        });
      }

      // Step 4: Generate print templates
      console.log("  → Generating print templates...");
      const printTemplates = await this.generatePrintTemplates(designContext);
      for (const [name, svg] of Object.entries(printTemplates)) {
        const path = join(assetsDir, "06_templates/print", `${name}.svg`);
        await writeFile(path, svg, "utf-8");
        files.push({
          path,
          type: "svg",
          description: `Print template: ${name}`,
          size_bytes: Buffer.byteLength(svg),
        });
      }

      // Step 5: Generate email signature
      console.log("  → Generating digital templates...");
      const emailSig = await this.generateEmailSignature(designContext);
      const emailPath = join(assetsDir, "06_templates/digital", "email-signature.html");
      await writeFile(emailPath, emailSig, "utf-8");
      files.push({
        path: emailPath,
        type: "html",
        description: "Email signature template",
        size_bytes: Buffer.byteLength(emailSig),
      });

      // Step 6: Generate color palette swatch
      console.log("  → Generating color swatches...");
      const swatch = await this.generateColorSwatch(designContext);
      const swatchPath = join(assetsDir, "02_colors", "palette-preview.svg");
      await writeFile(swatchPath, swatch, "utf-8");
      files.push({
        path: swatchPath,
        type: "svg",
        description: "Color palette preview",
        size_bytes: Buffer.byteLength(swatch),
      });

    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }

    return {
      phase: "assets",
      success: errors.length === 0,
      files,
      summary: `Generated ${files.length} brand assets`,
      errors: errors.length > 0 ? errors : undefined,
      duration_ms: Date.now() - start,
    };
  }

  private async loadDesignContext(): Promise<string> {
    const paths = [
      join(this.outputDir, "strategy", "mtp.md"),
      join(this.outputDir, "design", "colors.md"),
      join(this.outputDir, "design", "typography.md"),
      join(this.outputDir, "design", "design-principles.md"),
    ];

    let context = "";
    for (const path of paths) {
      if (existsSync(path)) {
        const content = await readFile(path, "utf-8");
        context += `\n${content.slice(0, 1500)}\n`;
      }
    }

    // Also try to load color tokens
    const colorTokensPath = join(this.outputDir, "tokens", "colors.json");
    if (existsSync(colorTokensPath)) {
      context += `\nColor tokens:\n${await readFile(colorTokensPath, "utf-8")}\n`;
    }

    return context;
  }

  private async generateLogos(
    designContext: string
  ): Promise<Record<string, string>> {
    const prompt = `Generate SVG logo concepts for "${this.config.project.name}".

${designContext ? `Design context:\n${designContext.slice(0, 3000)}` : ""}

Brand description: ${this.config.project.description}
Style: ${this.config.preferences.style || "modern, clean"}

Generate 3 logo variations as clean SVG code:

1. **logo-full** — Full logo with symbol + wordmark
2. **logo-icon** — Symbol/icon only (works at 32x32)
3. **logo-wordmark** — Text only, stylized

Requirements:
- Clean, minimal SVG (no raster images)
- Viewbox should be appropriately sized
- Use the brand colors from the design context
- Professional quality — this should look like it came from a real designer
- Each SVG should be self-contained

Return EXACTLY 3 SVG blocks separated by ---LOGO:name--- markers:

---LOGO:logo-full---
<svg ...>...</svg>
---LOGO:logo-icon---
<svg ...>...</svg>
---LOGO:logo-wordmark---
<svg ...>...</svg>`;

    const response = await this.llm.chat([
      {
        role: "system",
        content: "You are a logo designer. Generate clean, professional SVG logos. Output only SVG code in the exact format requested.",
      },
      { role: "user", content: prompt },
    ], { max_tokens: 8192 });

    const logos: Record<string, string> = {};
    const regex = /---LOGO:(\w[\w-]*)---\s*([\s\S]*?)(?=---LOGO:|$)/g;
    let match;

    while ((match = regex.exec(response.content)) !== null) {
      const name = match[1];
      const svgMatch = match[2].match(/<svg[\s\S]*?<\/svg>/);
      if (svgMatch && name) {
        logos[name] = svgMatch[0];
      }
    }

    // Fallback: if parsing failed, generate a simple placeholder
    if (Object.keys(logos).length === 0) {
      logos["logo-placeholder"] = this.generatePlaceholderLogo();
    }

    return logos;
  }

  private generatePlaceholderLogo(): string {
    const name = this.config.project.name;
    const initial = name.charAt(0).toUpperCase();
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <rect width="200" height="200" rx="24" fill="#1a1a2e"/>
  <text x="100" y="130" text-anchor="middle" font-family="system-ui, sans-serif" font-size="120" font-weight="700" fill="white">${initial}</text>
</svg>`;
  }

  private async generatePatterns(
    designContext: string
  ): Promise<Record<string, string>> {
    const prompt = `Generate an SVG brand pattern for "${this.config.project.name}".

${designContext ? `Design context:\n${designContext.slice(0, 2000)}` : ""}

Create a seamless, tileable SVG pattern that:
- Uses the brand colors
- Is subtle enough for backgrounds
- Reflects the brand personality
- Works at various scales

Return a single SVG that can be used as a CSS background-image via url() or as a pattern fill.
Output ONLY the SVG code, nothing else.`;

    const response = await this.llm.chat([
      { role: "system", content: "You are an SVG pattern designer. Output clean SVG code only." },
      { role: "user", content: prompt },
    ]);

    const svgMatch = response.content.match(/<svg[\s\S]*?<\/svg>/);
    return {
      "pattern-primary": svgMatch?.[0] || this.generateDefaultPattern(),
    };
  }

  private generateDefaultPattern(): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
  <rect width="60" height="60" fill="#f8f9fa"/>
  <circle cx="30" cy="30" r="1.5" fill="#dee2e6"/>
  <circle cx="0" cy="0" r="1.5" fill="#dee2e6"/>
  <circle cx="60" cy="0" r="1.5" fill="#dee2e6"/>
  <circle cx="0" cy="60" r="1.5" fill="#dee2e6"/>
  <circle cx="60" cy="60" r="1.5" fill="#dee2e6"/>
</svg>`;
  }

  private async generateSocialTemplates(
    designContext: string
  ): Promise<Record<string, string>> {
    const sizes: Record<string, { w: number; h: number }> = {
      "twitter-header": { w: 1500, h: 500 },
      "og-image": { w: 1200, h: 630 },
      "linkedin-banner": { w: 1584, h: 396 },
    };

    const templates: Record<string, string> = {};

    for (const [name, size] of Object.entries(sizes)) {
      const prompt = `Generate an SVG social media template for "${this.config.project.name}".

Dimensions: ${size.w}x${size.h}
Template type: ${name}
Brand tagline: ${this.config.project.tagline || this.config.project.name}
${designContext ? `Design context:\n${designContext.slice(0, 1500)}` : ""}

Create a clean, on-brand SVG that includes:
- Brand name prominently displayed
- Tagline or key message area
- Brand colors and visual elements
- Professional layout

Output ONLY the SVG code.`;

      const response = await this.llm.chat([
        { role: "system", content: "Generate a clean SVG template. Output only SVG code." },
        { role: "user", content: prompt },
      ]);

      const svgMatch = response.content.match(/<svg[\s\S]*?<\/svg>/);
      templates[name] = svgMatch?.[0] || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size.w} ${size.h}" width="${size.w}" height="${size.h}"><rect width="${size.w}" height="${size.h}" fill="#1a1a2e"/><text x="${size.w / 2}" y="${size.h / 2}" text-anchor="middle" fill="white" font-family="system-ui" font-size="48">${this.config.project.name}</text></svg>`;
    }

    return templates;
  }

  private async generatePrintTemplates(
    designContext: string
  ): Promise<Record<string, string>> {
    const prompt = `Generate SVG print templates for "${this.config.project.name}".

${designContext ? `Design context:\n${designContext.slice(0, 2000)}` : ""}

Generate 2 SVG templates separated by ---TEMPLATE:name--- markers:

---TEMPLATE:business-card---
Standard business card (3.5" x 2" = 1050x600 at 300dpi conceptual)
Include: name placeholder, title placeholder, email, phone, website, logo area
Use brand colors.

---TEMPLATE:letterhead---
Letter size (8.5" x 11" conceptual = 850x1100)
Include: logo at top, address block, footer with contact info
Clean, professional layout.

Output ONLY SVG code in the exact format above.`;

    const response = await this.llm.chat([
      { role: "system", content: "Generate clean SVG print templates. Output only SVG." },
      { role: "user", content: prompt },
    ], { max_tokens: 8192 });

    const templates: Record<string, string> = {};
    const regex = /---TEMPLATE:(\w[\w-]*)---\s*([\s\S]*?)(?=---TEMPLATE:|$)/g;
    let match;

    while ((match = regex.exec(response.content)) !== null) {
      const name = match[1];
      const svgMatch = match[2].match(/<svg[\s\S]*?<\/svg>/);
      if (svgMatch && name) {
        templates[name] = svgMatch[0];
      }
    }

    return templates;
  }

  private async generateEmailSignature(designContext: string): Promise<string> {
    const prompt = `Generate an HTML email signature for "${this.config.project.name}".

${designContext ? `Design context:\n${designContext.slice(0, 1000)}` : ""}

Requirements:
- Table-based layout (for email client compatibility)
- Inline CSS only
- Brand colors
- Placeholders: {{name}}, {{title}}, {{email}}, {{phone}}, {{website}}
- Clean, professional
- Under 5KB total

Output ONLY the HTML code.`;

    const response = await this.llm.chat([
      { role: "system", content: "Generate email-compatible HTML. Inline CSS, table layout, no external resources." },
      { role: "user", content: prompt },
    ]);

    return response.content;
  }

  private async generateColorSwatch(designContext: string): Promise<string> {
    // Try to read color tokens and generate a swatch programmatically
    const colorsPath = join(this.outputDir, "tokens", "colors.json");
    if (existsSync(colorsPath)) {
      try {
        const tokens = JSON.parse(await readFile(colorsPath, "utf-8"));
        return this.buildSwatchSVG(tokens);
      } catch {
        // Fall through to LLM generation
      }
    }

    const prompt = `Generate an SVG color palette swatch card for "${this.config.project.name}".
${designContext ? `Colors:\n${designContext.slice(0, 1000)}` : ""}
Show all brand colors as labeled rectangles with hex codes. Professional layout.
Output ONLY SVG code.`;

    const response = await this.llm.chat([
      { role: "system", content: "Generate SVG. Output only SVG code." },
      { role: "user", content: prompt },
    ]);

    const match = response.content.match(/<svg[\s\S]*?<\/svg>/);
    return match?.[0] || '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#ccc"/></svg>';
  }

  private buildSwatchSVG(tokens: Record<string, unknown>): string {
    // Simple programmatic swatch builder
    let y = 20;
    let rects = "";
    const colors = (tokens as { color?: Record<string, unknown> }).color || {};

    for (const [group, scales] of Object.entries(colors)) {
      if (typeof scales !== "object" || !scales) continue;
      rects += `<text x="20" y="${y}" font-family="system-ui" font-size="14" font-weight="600" fill="#333">${group}</text>`;
      y += 10;
      let x = 20;

      for (const [shade, val] of Object.entries(scales as Record<string, unknown>)) {
        const hex = (val as { $value?: string })?.$value;
        if (!hex || typeof hex !== "string") continue;
        rects += `<rect x="${x}" y="${y}" width="60" height="40" rx="4" fill="${hex}"/>`;
        rects += `<text x="${x + 30}" y="${y + 55}" text-anchor="middle" font-family="monospace" font-size="8" fill="#666">${shade}</text>`;
        x += 70;
        if (x > 780) {
          x = 20;
          y += 70;
        }
      }
      y += 80;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 ${y + 20}" width="840" height="${y + 20}">
  <rect width="840" height="${y + 20}" fill="white"/>
  ${rects}
</svg>`;
  }
}
