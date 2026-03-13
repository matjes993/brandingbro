/**
 * Core type definitions for BrandingBro
 */

// ============================================================
// brand.yml schema types
// ============================================================

export interface BrandConfig {
  project: ProjectConfig;
  abundance: AbundanceConfig;
  audience: AudienceConfig;
  personality: PersonalityConfig;
  preferences: PreferencesConfig;
  pipeline: PipelineConfig;
}

export interface ProjectConfig {
  name: string;
  tagline?: string;
  description: string;
  repo?: string;
  website?: string;
}

export interface AbundanceConfig {
  mtp?: string;
  moonshots?: string[];
  six_ds?: SixDsConfig;
  exponential_tech?: string[];
}

export interface SixDsConfig {
  digitize?: string;
  deceptive?: string;
  disruptive?: string;
  demonetize?: string;
  dematerialize?: string;
  democratize?: string;
}

export interface AudienceConfig {
  primary?: string;
  secondary?: string;
  psychographic?: string;
}

export interface PersonalityConfig {
  traits?: string[];
  archetypes?: BrandArchetype[];
}

export type BrandArchetype =
  | "Innocent"
  | "Explorer"
  | "Sage"
  | "Hero"
  | "Outlaw"
  | "Magician"
  | "Regular"
  | "Lover"
  | "Jester"
  | "Caregiver"
  | "Creator"
  | "Ruler";

export interface PreferencesConfig {
  style?: string;
  color_mood?: string;
  industry?: string;
  inspirations?: string[];
}

export interface PipelineConfig {
  llm_provider: LLMProvider;
  llm_model: string;
  image_provider: ImageProvider;
  image_model: string;
  auto_approve: boolean;
  output_formats: OutputFormats;
}

export type LLMProvider =
  | "openrouter"
  | "anthropic"
  | "openai"
  | "ollama"
  | "custom";
export type ImageProvider = "replicate" | "together" | "local";

export interface OutputFormats {
  brand_book: ("pdf" | "html")[];
  tokens: ("css" | "json" | "scss" | "tailwind")[];
  logos: ("svg" | "png" | "eps")[];
  templates: ("figma" | "canva")[];
}

// ============================================================
// Pipeline types
// ============================================================

export type PipelinePhase = "strategy" | "design" | "assets" | "assembly";

export interface PipelineOptions {
  phase?: PipelinePhase | "all";
  feedback?: string;
  dryRun?: boolean;
  outputDir?: string;
  verbose?: boolean;
}

export interface PhaseResult {
  phase: PipelinePhase;
  success: boolean;
  files: GeneratedFile[];
  summary: string;
  errors?: string[];
  duration_ms: number;
}

export interface GeneratedFile {
  path: string;
  type: FileType;
  description: string;
  size_bytes: number;
}

export type FileType =
  | "markdown"
  | "json"
  | "yaml"
  | "svg"
  | "png"
  | "pdf"
  | "html"
  | "css"
  | "scss"
  | "font"
  | "zip";

// ============================================================
// LLM types
// ============================================================

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  model: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
}

export interface LLMProviderInterface {
  chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse>;
  name: string;
}

export interface LLMChatOptions {
  temperature?: number;
  max_tokens?: number;
  json_mode?: boolean;
}

// ============================================================
// Strategy phase types
// ============================================================

export interface BrandStrategy {
  mtp: string;
  moonshots: Moonshot[];
  six_ds: SixDsAnalysis;
  positioning: BrandPositioning;
  personality: BrandPersonalityProfile;
  voice: BrandVoice;
  messaging: BrandMessaging;
}

export interface Moonshot {
  goal: string;
  timeline: string;
  metric: string;
}

export interface SixDsAnalysis {
  digitize: string;
  deceptive: string;
  disruptive: string;
  demonetize: string;
  dematerialize: string;
  democratize: string;
}

export interface BrandPositioning {
  category: string;
  differentiation: string;
  value_proposition: string;
  competitive_landscape: string;
}

export interface BrandPersonalityProfile {
  traits: string[];
  archetypes: string[];
  human_description: string;
}

export interface BrandVoice {
  tone: string[];
  vocabulary: VocabularyGuideline;
  writing_principles: string[];
  examples: VoiceExample[];
}

export interface VocabularyGuideline {
  preferred: string[];
  avoided: string[];
}

export interface VoiceExample {
  context: string;
  good: string;
  bad: string;
}

export interface BrandMessaging {
  taglines: string[];
  elevator_pitch_30s: string;
  elevator_pitch_60s: string;
  key_messages: string[];
  boilerplate: string;
}

// ============================================================
// Design phase types
// ============================================================

export interface DesignSystem {
  colors: ColorSystem;
  typography: TypographySystem;
  spacing: SpacingScale;
  elevation: ElevationScale;
  border_radius: BorderRadiusScale;
  motion: MotionSystem;
}

export interface ColorSystem {
  primary: ColorScale;
  secondary: ColorScale;
  accent: ColorScale;
  neutral: ColorScale;
  semantic: SemanticColors;
}

export interface ColorScale {
  50: string;
  100: string;
  200: string;
  300: string;
  400: string;
  500: string;
  600: string;
  700: string;
  800: string;
  900: string;
  950: string;
}

export interface SemanticColors {
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface TypographySystem {
  heading: FontSpec;
  body: FontSpec;
  mono?: FontSpec;
  scale: TypeScale;
}

export interface FontSpec {
  family: string;
  weights: number[];
  fallback: string[];
  source: string; // URL or "system"
}

export interface TypeScale {
  base: number;
  ratio: number;
  sizes: Record<string, string>;
}

export interface SpacingScale {
  unit: number;
  scale: Record<string, string>;
}

export interface ElevationScale {
  levels: Record<string, string>;
}

export interface BorderRadiusScale {
  scale: Record<string, string>;
}

export interface MotionSystem {
  durations: Record<string, string>;
  easings: Record<string, string>;
}

// ============================================================
// Repo analysis types
// ============================================================

export interface RepoContext {
  name: string;
  description?: string;
  readme?: string;
  language?: string;
  framework?: string;
  dependencies?: string[];
  topics?: string[];
}
