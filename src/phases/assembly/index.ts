/**
 * Phase 4: Brand Book Assembly
 *
 * Compiles all generated strategy, design, and assets into:
 * - Brand book (HTML)
 * - Brand book (PDF via HTML-to-PDF)
 * - Asset kit (ZIP)
 * - Quick reference card
 */

import { mkdir, writeFile, readFile, readdir } from "fs/promises";
import { join, relative } from "path";
import { existsSync } from "fs";
import type {
  BrandConfig,
  LLMProviderInterface,
  PipelineOptions,
  PhaseResult,
  GeneratedFile,
} from "../../types.js";

export class AssemblyPhase {
  constructor(
    private config: BrandConfig,
    private llm: LLMProviderInterface,
    private outputDir: string
  ) {}

  async execute(options: PipelineOptions): Promise<PhaseResult> {
    const start = Date.now();
    const files: GeneratedFile[] = [];
    const errors: string[] = [];

    const outputPath = join(this.outputDir, "output");
    await mkdir(outputPath, { recursive: true });

    try {
      // Collect all content from previous phases
      const content = await this.collectContent();

      // Step 1: Generate HTML brand book
      console.log("  → Assembling HTML brand book...");
      const html = await this.buildHTMLBrandBook(content);
      const htmlPath = join(outputPath, "brand-book.html");
      await writeFile(htmlPath, html, "utf-8");
      files.push({
        path: htmlPath,
        type: "html",
        description: "Interactive Brand Guidelines (HTML)",
        size_bytes: Buffer.byteLength(html),
      });

      // Step 2: Generate quick reference card
      console.log("  → Creating quick reference card...");
      const quickRef = await this.buildQuickReference(content);
      const quickRefPath = join(outputPath, "quick-reference.html");
      await writeFile(quickRefPath, quickRef, "utf-8");
      files.push({
        path: quickRefPath,
        type: "html",
        description: "One-page Brand Quick Reference",
        size_bytes: Buffer.byteLength(quickRef),
      });

      // Step 3: Generate README for the brand kit
      console.log("  → Writing brand kit README...");
      const readme = this.buildBrandKitReadme(content);
      const readmePath = join(outputPath, "README.md");
      await writeFile(readmePath, readme, "utf-8");
      files.push({
        path: readmePath,
        type: "markdown",
        description: "Brand Kit Usage Guide",
        size_bytes: Buffer.byteLength(readme),
      });

      // Step 4: Generate manifest
      const manifest = {
        brand: this.config.project.name,
        generated_at: new Date().toISOString(),
        generator: "BrandingBro v0.1.0",
        phases_completed: await this.detectCompletedPhases(),
        files: files.map((f) => ({
          path: relative(this.outputDir, f.path),
          type: f.type,
          description: f.description,
        })),
      };
      const manifestPath = join(outputPath, "manifest.json");
      await writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");
      files.push({
        path: manifestPath,
        type: "json",
        description: "Brand Kit Manifest",
        size_bytes: Buffer.byteLength(JSON.stringify(manifest)),
      });

    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }

    return {
      phase: "assembly",
      success: errors.length === 0,
      files,
      summary: `Assembled ${files.length} brand deliverables`,
      errors: errors.length > 0 ? errors : undefined,
      duration_ms: Date.now() - start,
    };
  }

  private async collectContent(): Promise<Record<string, string>> {
    const content: Record<string, string> = {};
    const dirs = ["strategy", "design"];

    for (const dir of dirs) {
      const dirPath = join(this.outputDir, dir);
      if (!existsSync(dirPath)) continue;

      const files = await readdir(dirPath);
      for (const file of files) {
        if (file.endsWith(".md")) {
          content[`${dir}/${file}`] = await readFile(
            join(dirPath, file),
            "utf-8"
          );
        }
      }
    }

    // Load tokens
    const tokensDir = join(this.outputDir, "tokens");
    if (existsSync(tokensDir)) {
      const tokenFiles = await readdir(tokensDir);
      for (const file of tokenFiles) {
        if (file.endsWith(".json")) {
          content[`tokens/${file}`] = await readFile(
            join(tokensDir, file),
            "utf-8"
          );
        }
      }
    }

    return content;
  }

  private async buildHTMLBrandBook(
    content: Record<string, string>
  ): Promise<string> {
    const name = this.config.project.name;
    const sections = Object.entries(content)
      .filter(([key]) => key.endsWith(".md"))
      .map(([key, md]) => {
        const title = key
          .replace(/^(strategy|design)\//, "")
          .replace(/\.md$/, "")
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        // Simple markdown-to-html (basic conversion)
        const html = this.simpleMarkdownToHTML(md);
        return `<section id="${key.replace(/[/.]/g, "-")}"><h2>${title}</h2>${html}</section>`;
      })
      .join("\n");

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name} — Brand Guidelines</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #1a1a2e; max-width: 960px; margin: 0 auto; padding: 2rem; }
    h1 { font-size: 3rem; margin-bottom: 0.5rem; }
    h2 { font-size: 1.75rem; margin: 3rem 0 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid #eee; }
    h3 { font-size: 1.25rem; margin: 2rem 0 0.75rem; }
    p { margin-bottom: 1rem; }
    section { margin-bottom: 4rem; }
    .cover { text-align: center; padding: 6rem 2rem; margin-bottom: 4rem; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; border-radius: 1rem; }
    .cover h1 { font-size: 4rem; }
    .cover p { font-size: 1.25rem; opacity: 0.8; }
    .meta { color: #666; font-size: 0.875rem; margin-top: 4rem; padding-top: 2rem; border-top: 1px solid #eee; }
    nav { position: sticky; top: 0; background: white; padding: 1rem 0; border-bottom: 1px solid #eee; margin-bottom: 2rem; z-index: 10; }
    nav a { margin-right: 1rem; text-decoration: none; color: #555; font-size: 0.875rem; }
    nav a:hover { color: #1a1a2e; }
    pre { background: #f5f5f5; padding: 1rem; border-radius: 0.5rem; overflow-x: auto; margin: 1rem 0; }
    code { font-family: 'SF Mono', Consolas, monospace; font-size: 0.875rem; }
    ul, ol { padding-left: 1.5rem; margin-bottom: 1rem; }
    li { margin-bottom: 0.25rem; }
    strong { font-weight: 600; }
    @media print { nav { display: none; } .cover { break-after: page; } section { break-inside: avoid; } }
  </style>
</head>
<body>
  <div class="cover">
    <h1>${name}</h1>
    <p>Brand Guidelines</p>
    <p style="margin-top: 2rem; font-size: 0.875rem; opacity: 0.6;">Generated by BrandingBro</p>
  </div>

  ${sections}

  <div class="meta">
    <p>Generated by <strong>BrandingBro</strong> on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
    <p>This brand book was generated using AI-assisted design. All assets should be reviewed and refined by your team.</p>
  </div>
</body>
</html>`;
  }

  private async buildQuickReference(
    content: Record<string, string>
  ): Promise<string> {
    // Use LLM to summarize everything into a one-page reference
    const allContent = Object.values(content).join("\n\n").slice(0, 10000);

    const response = await this.llm.chat([
      {
        role: "system",
        content: "You generate clean, minimal HTML. Use inline styles only. Professional design.",
      },
      {
        role: "user",
        content: `Create a one-page brand quick reference card for "${this.config.project.name}".

Brand content to summarize:
${allContent}

Generate a single-page HTML document (max 1200x800 viewport) that shows:
- Brand name and tagline
- MTP (one line)
- 3 key messages
- Color palette (colored boxes with hex codes)
- Font names
- Brand voice summary (3 words)
- Logo usage do/don't

Keep it scannable — this is a cheat sheet, not a document. Use CSS grid for layout.
Output ONLY the complete HTML.`,
      },
    ], { max_tokens: 4096 });

    return response.content;
  }

  private buildBrandKitReadme(content: Record<string, string>): string {
    return `# ${this.config.project.name} — Brand Kit

This brand kit was generated by [BrandingBro](https://github.com/brandingbro/brandingbro).

## Contents

### Strategy
${Object.keys(content).filter((k) => k.startsWith("strategy/")).map((k) => `- ${k}`).join("\n")}

### Design System
${Object.keys(content).filter((k) => k.startsWith("design/")).map((k) => `- ${k}`).join("\n")}

### Design Tokens
${Object.keys(content).filter((k) => k.startsWith("tokens/")).map((k) => `- ${k}`).join("\n")}

### Assets
See the \`assets/\` directory for logos, patterns, templates, and icons.

### Brand Book
- \`output/brand-book.html\` — Full interactive brand guidelines
- \`output/quick-reference.html\` — One-page cheat sheet

## Usage

### CSS Custom Properties
\`\`\`html
<link rel="stylesheet" href="tokens/_compiled/tokens.css">
\`\`\`

### Design Tokens (JSON)
Import from \`tokens/\` directory for your design system tooling.

## Regenerating

\`\`\`bash
brandingbro generate --phase strategy   # Regenerate strategy
brandingbro generate --phase design     # Regenerate design system
brandingbro generate --phase assets     # Regenerate visual assets
brandingbro generate --phase assembly   # Recompile brand book
brandingbro generate                    # Full pipeline
\`\`\`

---

*Generated on ${new Date().toISOString().split("T")[0]} by BrandingBro v0.1.0*
`;
  }

  private async detectCompletedPhases(): Promise<string[]> {
    const phases: string[] = [];
    if (existsSync(join(this.outputDir, "strategy"))) phases.push("strategy");
    if (existsSync(join(this.outputDir, "design"))) phases.push("design");
    if (existsSync(join(this.outputDir, "tokens"))) phases.push("tokens");
    if (existsSync(join(this.outputDir, "assets"))) phases.push("assets");
    return phases;
  }

  private simpleMarkdownToHTML(md: string): string {
    return md
      .replace(/^### (.+)$/gm, "<h3>$1</h3>")
      .replace(/^## (.+)$/gm, "<h3>$1</h3>") // Downgrade since we wrap in h2
      .replace(/^# (.+)$/gm, "<h3>$1</h3>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/^- (.+)$/gm, "<li>$1</li>")
      .replace(/(<li>.*<\/li>\n?)+/g, "<ul>$&</ul>")
      .replace(/^(?!<[hul])(.*\S.*)$/gm, "<p>$1</p>")
      .replace(/\n{3,}/g, "\n\n");
  }
}
