#!/usr/bin/env node

/**
 * BrandingBro CLI
 *
 * Usage:
 *   brandingbro init                    # Create brand.yml in current directory
 *   brandingbro generate                # Run full pipeline
 *   brandingbro generate --phase strategy  # Run specific phase
 *   brandingbro generate --feedback "..."  # Re-run with feedback
 */

import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { existsSync } from "fs";
import { writeFile } from "fs/promises";
import { resolve } from "path";
import { BrandingBro } from "../core.js";
import { generateTemplate } from "../schema/config.js";
import type { PipelinePhase } from "../types.js";

const program = new Command();

program
  .name("brandingbro")
  .description(
    "Brand-as-Code CI/CD pipeline — turn your repo into a brand identity"
  )
  .version("0.1.0");

// ============================================================
// Init command
// ============================================================
program
  .command("init")
  .description("Create a brand.yml template in the current directory")
  .option("-n, --name <name>", "Project name", "MyProject")
  .action(async (opts) => {
    const targetPath = resolve(process.cwd(), "brand.yml");

    if (existsSync(targetPath)) {
      console.log(
        chalk.yellow("⚠️  brand.yml already exists. Use --force to overwrite.")
      );
      return;
    }

    const template = generateTemplate(opts.name);
    await writeFile(targetPath, template, "utf-8");
    console.log(chalk.green("✅ Created brand.yml"));
    console.log(chalk.dim("   Edit it with your project details, then run:"));
    console.log(chalk.cyan("   brandingbro generate"));
  });

// ============================================================
// Generate command
// ============================================================
program
  .command("generate")
  .description("Run the brand generation pipeline")
  .option(
    "-p, --phase <phase>",
    "Run specific phase (strategy|design|assets|assembly)",
    "all"
  )
  .option("-f, --feedback <text>", "Feedback from previous run")
  .option("-c, --config <path>", "Path to brand.yml", "brand.yml")
  .option("-o, --output <dir>", "Output directory", ".brandingbro")
  .option("--dry-run", "Preview what would be generated without running")
  .option("-v, --verbose", "Verbose output")
  .action(async (opts) => {
    const configPath = resolve(process.cwd(), opts.config);

    if (!existsSync(configPath)) {
      console.log(
        chalk.red(`❌ No brand.yml found at ${configPath}`)
      );
      console.log(chalk.dim("   Run `brandingbro init` to create one."));
      process.exit(1);
    }

    console.log(
      chalk.bold("\n🎨 BrandingBro — Brand-as-Code Pipeline\n")
    );

    const spinner = ora("Loading configuration...").start();

    try {
      const pipeline = await BrandingBro.fromFile(configPath, opts.output);
      const config = pipeline.getConfig();
      spinner.succeed(
        `Loaded config for ${chalk.bold(config.project.name)}`
      );

      if (opts.dryRun) {
        console.log(chalk.dim("\n[Dry run] Would execute:"));
        const phases =
          opts.phase === "all"
            ? ["strategy", "design", "assets", "assembly"]
            : [opts.phase];
        phases.forEach((p: string) =>
          console.log(chalk.dim(`  → Phase: ${p}`))
        );
        console.log(
          chalk.dim(
            `  → LLM: ${config.pipeline.llm_provider}/${config.pipeline.llm_model}`
          )
        );
        console.log(
          chalk.dim(`  → Output: ${opts.output}/`)
        );
        return;
      }

      const results = await pipeline.run({
        phase: opts.phase as PipelinePhase | "all",
        feedback: opts.feedback,
        outputDir: opts.output,
        verbose: opts.verbose,
      });

      // Summary
      console.log(chalk.bold("\n📊 Pipeline Summary\n"));
      for (const result of results) {
        const icon = result.success ? "✅" : "❌";
        const time = `${(result.duration_ms / 1000).toFixed(1)}s`;
        console.log(
          `${icon} ${result.phase.padEnd(12)} ${result.files.length} files  ${chalk.dim(time)}`
        );
        if (result.errors?.length) {
          result.errors.forEach((e) =>
            console.log(chalk.red(`   ${e}`))
          );
        }
      }

      const totalFiles = results.reduce(
        (sum, r) => sum + r.files.length,
        0
      );
      const allSuccess = results.every((r) => r.success);

      console.log(
        allSuccess
          ? chalk.green(
              `\n🎉 Done! ${totalFiles} files generated in ${opts.output}/`
            )
          : chalk.yellow(
              `\n⚠️  Pipeline completed with errors. Check output above.`
            )
      );
    } catch (error) {
      spinner.fail("Pipeline failed");
      console.error(
        chalk.red(
          error instanceof Error ? error.message : String(error)
        )
      );
      process.exit(1);
    }
  });

// ============================================================
// Validate command
// ============================================================
program
  .command("validate")
  .description("Validate a brand.yml file")
  .option("-c, --config <path>", "Path to brand.yml", "brand.yml")
  .action(async (opts) => {
    const configPath = resolve(process.cwd(), opts.config);

    try {
      const pipeline = await BrandingBro.fromFile(configPath);
      const config = pipeline.getConfig();
      console.log(chalk.green("✅ brand.yml is valid"));
      console.log(chalk.dim(`   Project: ${config.project.name}`));
      console.log(
        chalk.dim(
          `   LLM: ${config.pipeline.llm_provider}/${config.pipeline.llm_model}`
        )
      );
      if (config.abundance.mtp) {
        console.log(chalk.dim(`   MTP: ${config.abundance.mtp}`));
      }
    } catch (error) {
      console.error(
        chalk.red(
          error instanceof Error ? error.message : String(error)
        )
      );
      process.exit(1);
    }
  });

program.parse();
