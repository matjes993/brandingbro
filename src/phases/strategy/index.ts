/**
 * Phase 1: Brand Strategy Generation
 *
 * Analyzes the project repo/description and generates:
 * - Massive Transformative Purpose (MTP)
 * - Moonshot goals
 * - 6Ds exponential analysis
 * - Brand positioning
 * - Brand personality profile
 * - Brand voice & tone guidelines
 * - Messaging framework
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
  BrandStrategy,
} from "../../types.js";
import {
  buildStrategySystemPrompt,
  buildStrategyUserPrompt,
  buildVoicePrompt,
  buildMessagingPrompt,
} from "./prompts.js";

export class StrategyPhase {
  constructor(
    private config: BrandConfig,
    private llm: LLMProviderInterface,
    private outputDir: string
  ) {}

  async execute(options: PipelineOptions): Promise<PhaseResult> {
    const start = Date.now();
    const files: GeneratedFile[] = [];
    const errors: string[] = [];
    const strategyDir = join(this.outputDir, "strategy");

    await mkdir(strategyDir, { recursive: true });

    try {
      // Step 1: Analyze repo context if available
      const repoContext = await this.analyzeRepo();

      // Step 2: Generate MTP & Moonshots
      console.log("  → Generating MTP & Moonshots...");
      const mtpResult = await this.generateMTP(repoContext);
      const mtpFile = join(strategyDir, "mtp.md");
      await writeFile(mtpFile, mtpResult, "utf-8");
      files.push({
        path: mtpFile,
        type: "markdown",
        description: "Massive Transformative Purpose & Moonshots",
        size_bytes: Buffer.byteLength(mtpResult),
      });

      // Step 3: Generate 6Ds Analysis
      console.log("  → Generating 6Ds exponential analysis...");
      const sixDsResult = await this.generateSixDs(repoContext);
      const sixDsFile = join(strategyDir, "six-ds.md");
      await writeFile(sixDsFile, sixDsResult, "utf-8");
      files.push({
        path: sixDsFile,
        type: "markdown",
        description: "6Ds Exponential Growth Analysis",
        size_bytes: Buffer.byteLength(sixDsResult),
      });

      // Step 4: Generate Brand Voice
      console.log("  → Generating brand voice guidelines...");
      const voiceResult = await this.generateVoice(repoContext);
      const voiceFile = join(strategyDir, "brand-voice.md");
      await writeFile(voiceFile, voiceResult, "utf-8");
      files.push({
        path: voiceFile,
        type: "markdown",
        description: "Brand Voice & Tone Guidelines",
        size_bytes: Buffer.byteLength(voiceResult),
      });

      // Step 5: Generate Messaging
      console.log("  → Generating messaging framework...");
      const messagingResult = await this.generateMessaging(repoContext);
      const messagingFile = join(strategyDir, "messaging.md");
      await writeFile(messagingFile, messagingResult, "utf-8");
      files.push({
        path: messagingFile,
        type: "markdown",
        description: "Messaging Framework & Taglines",
        size_bytes: Buffer.byteLength(messagingResult),
      });

      // Step 6: Generate positioning
      console.log("  → Generating brand positioning...");
      const positioningResult = await this.generatePositioning(repoContext);
      const positioningFile = join(strategyDir, "positioning.md");
      await writeFile(positioningFile, positioningResult, "utf-8");
      files.push({
        path: positioningFile,
        type: "markdown",
        description: "Brand Positioning & Competitive Analysis",
        size_bytes: Buffer.byteLength(positioningResult),
      });

      // Step 7: Write machine-readable strategy summary
      const summaryFile = join(strategyDir, "strategy.json");
      const summary = {
        project: this.config.project.name,
        generated_at: new Date().toISOString(),
        llm: this.llm.name,
        phase: "strategy",
        files: files.map((f) => f.path),
      };
      await writeFile(summaryFile, JSON.stringify(summary, null, 2), "utf-8");
      files.push({
        path: summaryFile,
        type: "json",
        description: "Strategy phase metadata",
        size_bytes: Buffer.byteLength(JSON.stringify(summary)),
      });
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }

    return {
      phase: "strategy",
      success: errors.length === 0,
      files,
      summary: `Generated ${files.length} strategy documents for ${this.config.project.name}`,
      errors: errors.length > 0 ? errors : undefined,
      duration_ms: Date.now() - start,
    };
  }

  private async analyzeRepo(): Promise<string> {
    // Try to read README from the current directory
    const readmePaths = ["README.md", "readme.md", "README", "README.rst"];
    for (const p of readmePaths) {
      if (existsSync(p)) {
        const content = await readFile(p, "utf-8");
        return content.slice(0, 5000); // Limit context size
      }
    }

    // Try package.json for additional context
    if (existsSync("package.json")) {
      const pkg = JSON.parse(await readFile("package.json", "utf-8"));
      return `Package: ${pkg.name}\nDescription: ${pkg.description || ""}\nKeywords: ${(pkg.keywords || []).join(", ")}`;
    }

    return "";
  }

  private async generateMTP(repoContext: string): Promise<string> {
    const response = await this.llm.chat([
      {
        role: "system",
        content: buildStrategySystemPrompt(),
      },
      {
        role: "user",
        content: buildStrategyUserPrompt(this.config, repoContext, "mtp"),
      },
    ]);
    return response.content;
  }

  private async generateSixDs(repoContext: string): Promise<string> {
    const response = await this.llm.chat([
      {
        role: "system",
        content: buildStrategySystemPrompt(),
      },
      {
        role: "user",
        content: buildStrategyUserPrompt(this.config, repoContext, "six_ds"),
      },
    ]);
    return response.content;
  }

  private async generateVoice(repoContext: string): Promise<string> {
    const response = await this.llm.chat([
      {
        role: "system",
        content: buildStrategySystemPrompt(),
      },
      {
        role: "user",
        content: buildVoicePrompt(this.config, repoContext),
      },
    ]);
    return response.content;
  }

  private async generateMessaging(repoContext: string): Promise<string> {
    const response = await this.llm.chat([
      {
        role: "system",
        content: buildStrategySystemPrompt(),
      },
      {
        role: "user",
        content: buildMessagingPrompt(this.config, repoContext),
      },
    ]);
    return response.content;
  }

  private async generatePositioning(repoContext: string): Promise<string> {
    const response = await this.llm.chat([
      {
        role: "system",
        content: buildStrategySystemPrompt(),
      },
      {
        role: "user",
        content: buildStrategyUserPrompt(
          this.config,
          repoContext,
          "positioning"
        ),
      },
    ]);
    return response.content;
  }
}
