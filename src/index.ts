/**
 * BrandingBro — Brand-as-Code CI/CD Pipeline
 *
 * Turn your GitHub repo into a complete brand identity.
 * Powered by LLMs, design algorithms, and the Abundance framework.
 */

export { BrandingBro } from "./core.js";
export { loadBrandConfig, validateBrandConfig } from "./schema/config.js";
export { createLLMProvider } from "./llm/provider.js";
export type { BrandConfig, PhaseResult, PipelineOptions } from "./types.js";
