/**
 * BrandingBro — Core Pipeline Orchestrator
 */

import { loadBrandConfig } from "./schema/config.js";
import { createLLMProvider } from "./llm/provider.js";
import { StrategyPhase } from "./phases/strategy/index.js";
import { DesignPhase } from "./phases/design/index.js";
import { AssetsPhase } from "./phases/assets/index.js";
import { AssemblyPhase } from "./phases/assembly/index.js";
import type {
  BrandConfig,
  PipelineOptions,
  PhaseResult,
  PipelinePhase,
  LLMProviderInterface,
} from "./types.js";

export class BrandingBro {
  private config: BrandConfig;
  private llm: LLMProviderInterface;
  private outputDir: string;

  constructor(config: BrandConfig, outputDir = ".brandingbro") {
    this.config = config;
    this.outputDir = outputDir;
    this.llm = createLLMProvider(config.pipeline);
  }

  /**
   * Load from a brand.yml file path
   */
  static async fromFile(
    configPath: string,
    outputDir?: string
  ): Promise<BrandingBro> {
    const config = await loadBrandConfig(configPath);
    return new BrandingBro(config, outputDir);
  }

  /**
   * Run the full pipeline or a specific phase
   */
  async run(options: PipelineOptions = {}): Promise<PhaseResult[]> {
    const phase = options.phase || "all";
    const results: PhaseResult[] = [];

    const phases: PipelinePhase[] =
      phase === "all"
        ? ["strategy", "design", "assets", "assembly"]
        : [phase as PipelinePhase];

    for (const p of phases) {
      console.log(`\n🚀 Running phase: ${p}`);
      const start = Date.now();

      try {
        const result = await this.runPhase(p, options);
        results.push(result);

        if (!result.success) {
          console.error(`❌ Phase ${p} failed: ${result.errors?.join(", ")}`);
          if (phase === "all") break; // Stop pipeline on failure
        } else {
          console.log(
            `✅ Phase ${p} complete (${result.files.length} files generated)`
          );
        }
      } catch (error) {
        results.push({
          phase: p,
          success: false,
          files: [],
          summary: `Phase ${p} threw an error`,
          errors: [error instanceof Error ? error.message : String(error)],
          duration_ms: Date.now() - start,
        });
        if (phase === "all") break;
      }
    }

    return results;
  }

  private async runPhase(
    phase: PipelinePhase,
    options: PipelineOptions
  ): Promise<PhaseResult> {
    switch (phase) {
      case "strategy":
        return new StrategyPhase(
          this.config,
          this.llm,
          this.outputDir
        ).execute(options);
      case "design":
        return new DesignPhase(this.config, this.llm, this.outputDir).execute(
          options
        );
      case "assets":
        return new AssetsPhase(this.config, this.llm, this.outputDir).execute(
          options
        );
      case "assembly":
        return new AssemblyPhase(
          this.config,
          this.llm,
          this.outputDir
        ).execute(options);
      default:
        throw new Error(`Unknown phase: ${phase}`);
    }
  }

  getConfig(): BrandConfig {
    return this.config;
  }
}
