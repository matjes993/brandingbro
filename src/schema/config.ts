/**
 * Brand configuration loader and validator
 */

import { readFile } from "fs/promises";
import yaml from "js-yaml";
import { z } from "zod";
import type { BrandConfig } from "../types.js";

// ============================================================
// Zod schema for brand.yml validation
// ============================================================

const SixDsSchema = z.object({
  digitize: z.string().optional().default(""),
  deceptive: z.string().optional().default(""),
  disruptive: z.string().optional().default(""),
  demonetize: z.string().optional().default(""),
  dematerialize: z.string().optional().default(""),
  democratize: z.string().optional().default(""),
});

const AbundanceSchema = z.object({
  mtp: z.string().optional().default(""),
  moonshots: z.array(z.string()).optional().default([]),
  six_ds: SixDsSchema.optional().default({}),
  exponential_tech: z.array(z.string()).optional().default([]),
});

const AudienceSchema = z.object({
  primary: z.string().optional().default(""),
  secondary: z.string().optional().default(""),
  psychographic: z.string().optional().default(""),
});

const PersonalitySchema = z.object({
  traits: z.array(z.string()).optional().default([]),
  archetypes: z.array(z.string()).optional().default([]),
});

const PreferencesSchema = z.object({
  style: z.string().optional().default(""),
  color_mood: z.string().optional().default(""),
  industry: z.string().optional().default(""),
  inspirations: z.array(z.string()).optional().default([]),
});

const OutputFormatsSchema = z.object({
  brand_book: z.array(z.enum(["pdf", "html"])).default(["pdf", "html"]),
  tokens: z
    .array(z.enum(["css", "json", "scss", "tailwind"]))
    .default(["css", "json"]),
  logos: z.array(z.enum(["svg", "png", "eps"])).default(["svg", "png"]),
  templates: z.array(z.enum(["figma", "canva"])).default([]),
});

const PipelineSchema = z.object({
  llm_provider: z
    .enum(["openrouter", "anthropic", "openai", "ollama", "custom"])
    .default("openrouter"),
  llm_model: z.string().default("anthropic/claude-sonnet-4-6"),
  image_provider: z
    .enum(["replicate", "together", "local"])
    .default("replicate"),
  image_model: z.string().default("recraft-ai/recraft-v3-svg"),
  auto_approve: z.boolean().default(false),
  output_formats: OutputFormatsSchema.default({}),
});

const ProjectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  tagline: z.string().optional(),
  description: z.string().min(1, "Project description is required"),
  repo: z.string().url().optional(),
  website: z.string().url().optional(),
});

export const BrandConfigSchema = z.object({
  project: ProjectSchema,
  abundance: AbundanceSchema.optional().default({}),
  audience: AudienceSchema.optional().default({}),
  personality: PersonalitySchema.optional().default({}),
  preferences: PreferencesSchema.optional().default({}),
  pipeline: PipelineSchema.optional().default({}),
});

// ============================================================
// Loader functions
// ============================================================

/**
 * Load and validate brand.yml from a file path
 */
export async function loadBrandConfig(filePath: string): Promise<BrandConfig> {
  const content = await readFile(filePath, "utf-8");
  const raw = yaml.load(content) as Record<string, unknown>;
  return validateBrandConfig(raw);
}

/**
 * Validate a raw object against the brand config schema
 */
export function validateBrandConfig(
  raw: Record<string, unknown>
): BrandConfig {
  const result = BrandConfigSchema.safeParse(raw);

  if (!result.success) {
    const errors = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid brand.yml:\n${errors}`);
  }

  return result.data as BrandConfig;
}

/**
 * Generate a starter brand.yml template
 */
export function generateTemplate(projectName: string): string {
  return `# BrandingBro — brand.yml
# Generated starter template for: ${projectName}

project:
  name: "${projectName}"
  tagline: ""
  description: |
    Describe your project here. What does it do?
    Who is it for? Why does it matter?
  repo: ""
  website: ""

abundance:
  mtp: ""  # Your Massive Transformative Purpose
  moonshots: []
  six_ds:
    digitize: ""
    deceptive: ""
    disruptive: ""
    demonetize: ""
    dematerialize: ""
    democratize: ""
  exponential_tech: []

audience:
  primary: ""
  secondary: ""
  psychographic: ""

personality:
  traits: []
  archetypes: []

preferences:
  style: ""
  color_mood: ""
  industry: ""
  inspirations: []

pipeline:
  llm_provider: "openrouter"
  llm_model: "anthropic/claude-sonnet-4-6"
  image_provider: "replicate"
  image_model: "recraft-ai/recraft-v3-svg"
  auto_approve: false
  output_formats:
    brand_book: [pdf, html]
    tokens: [css, json, scss, tailwind]
    logos: [svg, png]
    templates: []
`;
}
