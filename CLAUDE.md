# CLAUDE.md — Development Guide for BrandingBro

## What is BrandingBro?

BrandingBro is a **Brand-as-Code CI/CD pipeline** that turns a GitHub repo into a complete corporate identity. Users provide a `brand.yml` config file and BrandingBro generates strategy documents, design systems, visual assets, and a compiled brand book — with human review checkpoints at each phase.

## Architecture

The pipeline has 4 phases, each building on the previous:

1. **Strategy** (`src/phases/strategy/`) — LLM-powered brand strategy generation (MTP, moonshots, voice, messaging, positioning). Built around Peter Diamandis' Abundance 360 framework.
2. **Design** (`src/phases/design/`) — Design system generation (colors, typography, tokens). Uses LLM + deterministic algorithms. Outputs W3C DTCG design tokens.
3. **Assets** (`src/phases/assets/`) — Visual asset generation (logos as SVG, patterns, social templates, print templates). Uses LLM for SVG generation.
4. **Assembly** (`src/phases/assembly/`) — Compiles everything into an HTML brand book, quick reference card, and packaged kit.

## Key Design Decisions

- **LLM-agnostic**: All LLM calls go through a unified provider (`src/llm/provider.ts`) using OpenAI-compatible API format. Supports OpenRouter, Anthropic, OpenAI, Ollama, and custom endpoints.
- **brand.yml as source of truth**: Everything flows from a single YAML config validated with Zod (`src/schema/config.ts`).
- **Design tokens follow W3C DTCG spec**: All tokens use `{"$value": "..."}` format.
- **SVG-first assets**: All generated visuals are SVG for scalability. PNG export happens as a post-processing step.
- **Human checkpoints via PRs**: In CI/CD mode, each phase creates a PR for review before proceeding.

## Tech Stack

- TypeScript (ESM), Node 20+
- `tsup` for bundling
- `vitest` for testing
- `zod` for schema validation
- `commander` for CLI
- `openai` SDK for LLM calls (works with any OpenAI-compatible API)
- `style-dictionary` for token compilation (planned)
- `sharp` for image processing (planned)
- `svgo` for SVG optimization (planned)

## Commands

```bash
npm run build          # Build with tsup
npm run dev            # Build in watch mode
npm test               # Run vitest
npm run typecheck      # TypeScript type checking

# CLI commands (after build)
node dist/cli/index.js init        # Create brand.yml
node dist/cli/index.js generate    # Run full pipeline
node dist/cli/index.js validate    # Validate brand.yml
```

## Directory Structure

```
src/
├── cli/index.ts           # CLI entry point (commander)
├── core.ts                # Pipeline orchestrator
├── types.ts               # All TypeScript types
├── index.ts               # Public API exports
├── schema/config.ts       # brand.yml schema + loader (zod)
├── llm/provider.ts        # LLM abstraction layer
├── phases/
│   ├── strategy/
│   │   ├── index.ts       # Phase executor
│   │   └── prompts.ts     # LLM prompt templates (Diamandis framework)
│   ├── design/index.ts    # Design system generation
│   ├── assets/index.ts    # Visual asset generation
│   └── assembly/index.ts  # Brand book compilation
└── utils/
    ├── color.ts           # Color manipulation (hex, contrast, scales)
    ├── svg.ts             # SVG processing
    └── fonts.ts           # Google Fonts integration
```

## Current Status & Priorities

### Working
- [x] CLI scaffolding with init/generate/validate commands
- [x] brand.yml schema with Zod validation
- [x] LLM provider abstraction (OpenRouter, Anthropic, OpenAI, Ollama)
- [x] Phase 1: Strategy generation with full prompt templates
- [x] Phase 2: Design system generation (colors, typography, tokens)
- [x] Phase 3: Asset generation (logos, patterns, templates)
- [x] Phase 4: Assembly (HTML brand book, quick reference)
- [x] GitHub Actions workflow

### Needs Work (Priority Order)
1. **Style Dictionary integration** — Replace the simple CSS compiler in design phase with proper Style Dictionary pipeline
2. **SVG quality** — LLM-generated SVGs often need cleanup. Integrate SVGO and add validation.
3. **Image generation API** — Add Replicate/Together integration for higher-quality logo generation (Recraft V3 SVG)
4. **Font downloading** — Actually download Google Fonts files into the asset kit
5. **PDF brand book** — Add Typst or WeasyPrint integration for PDF output
6. **Test coverage** — Add tests for schema validation, color utilities, and phase outputs
7. **Error handling** — Better error messages when LLM calls fail or return malformed content
8. **Token compilation** — Full Tailwind config generation from tokens
9. **ZIP packaging** — Bundle all assets into a downloadable ZIP

### Nice to Have
- Claude Skill packaging (`skill/SKILL.md`)
- OpenClaw AgentSkill packaging
- Figma plugin for token import
- Interactive mode with inquirer prompts
- Brand comparison tool (diff two brand.yml outputs)

## Environment Variables

```bash
# LLM API keys (set the one matching your pipeline.llm_provider)
OPENROUTER_API_KEY=sk-or-...
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# Image generation (for Phase 3)
REPLICATE_API_TOKEN=r8_...

# Optional: Custom LLM endpoint
LLM_BASE_URL=http://localhost:8000/v1
LLM_API_KEY=...
```

## Contribution Guidelines

- Follow existing code style (TypeScript strict mode, ESM imports)
- All LLM prompts live in dedicated `prompts.ts` files — keep them separate from logic
- Design tokens must follow W3C DTCG format
- Generated assets should be SVG-first
- Every phase must return a `PhaseResult` with proper file manifests
