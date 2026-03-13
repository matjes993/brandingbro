# BrandForge — Brand-as-Code CI/CD Pipeline

## The Vision

**Massively Transformative Purpose:** Democratize world-class branding so every ambitious project gets the identity it deserves — automatically.

BrandForge is an open-source pipeline that turns a GitHub repository into a complete corporate identity. Push your project description, get back a professional brand book with all assets, strategy, and design system — with human checkpoints at every stage.

---

## How It Works

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   INPUT       │────▶│  PHASE 1     │────▶│  PHASE 2     │────▶│  PHASE 3     │────▶│  PHASE 4     │
│               │     │  STRATEGY    │     │  DESIGN      │     │  ASSETS      │     │  ASSEMBLY    │
│  brand.yml    │     │  GENERATION  │     │  SYSTEM      │     │  GENERATION  │     │  & EXPORT    │
│  + README     │     │              │     │              │     │              │     │              │
│  + repo code  │     │  MTP/Mission │     │  Colors      │     │  Logo Suite  │     │  Brand Book  │
│               │     │  Moonshots   │     │  Typography  │     │  Patterns    │     │  Asset Kit   │
│               │     │  Brand Voice │     │  Tokens      │     │  Templates   │     │  Design      │
│               │     │  Positioning │     │  Spacing     │     │  Mockups     │     │  Tokens      │
└──────────────┘     └──────┬───────┘     └──────┬───────┘     └──────┬───────┘     └──────┬───────┘
                            │                     │                     │                     │
                      ┌─────▼─────┐         ┌─────▼─────┐         ┌─────▼─────┐         ┌─────▼─────┐
                      │ CHECKPOINT│         │ CHECKPOINT│         │ CHECKPOINT│         │ FINAL     │
                      │ PR Review │         │ PR Review │         │ PR Review │         │ REVIEW    │
                      │ + Feedback│         │ + Feedback│         │ + Feedback│         │           │
                      └───────────┘         └───────────┘         └───────────┘         └───────────┘
```

---

## Architecture

### Input Layer: `brand.yml`

A single YAML file is all you need. BrandForge reads your repo's README and code for additional context.

```yaml
# brand.yml — The single source of truth
project:
  name: "ProjectName"
  tagline: "One-line pitch"
  description: |
    2-3 paragraphs about what you're building,
    who it's for, and why it matters.
  repo: "https://github.com/org/repo"
  website: "https://example.com"  # optional

# Diamandis Abundance Framework (core)
abundance:
  mtp: ""  # Leave blank for auto-generation, or provide your own
  moonshots:
    - ""   # Up to 3 moonshot goals (optional, auto-generated if blank)
  six_ds:
    digitize: ""      # How does this digitize something physical?
    deceptive: ""     # Why might people underestimate this?
    disruptive: ""    # What does this disrupt?
    demonetize: ""    # What cost does this eliminate?
    dematerialize: "" # What physical thing does this replace?
    democratize: ""   # Who gets access that didn't before?
  exponential_tech: [] # e.g., [AI, blockchain, sensors, robotics]

# Audience & positioning
audience:
  primary: ""       # e.g., "Technical founders building AI products"
  secondary: ""     # e.g., "Enterprise innovation teams"
  psychographic: "" # Values, mindset, aspirations

# Brand personality (pick 3-5 from the spectrum)
personality:
  traits: []  # e.g., [bold, visionary, accessible, precise, warm]
  archetypes: []  # e.g., [Explorer, Creator] — Jungian brand archetypes

# Design preferences (all optional — AI fills gaps)
preferences:
  style: ""        # e.g., "minimalist", "bold", "tech-forward", "organic"
  color_mood: ""   # e.g., "energetic and warm", "calm and trustworthy"
  industry: ""     # e.g., "climate tech", "developer tools", "health"
  inspirations: [] # e.g., ["Stripe", "Linear", "Patagonia"]

# Pipeline configuration
pipeline:
  llm_provider: "openrouter"  # openrouter | anthropic | openai | ollama | custom
  llm_model: "anthropic/claude-sonnet-4-6"
  image_provider: "replicate"  # replicate | together | local
  image_model: "recraft-ai/recraft-v3-svg"
  auto_approve: false  # If true, skips PR checkpoints (not recommended)
  output_formats:
    brand_book: [pdf, html]
    tokens: [css, json, scss, tailwind]
    logos: [svg, png, eps]
    templates: [figma, canva]  # export targets
```

### Pipeline Phases (GitHub Actions)

#### Phase 1: Brand Strategy Generation

**Trigger:** Push/update to `brand.yml` or manual dispatch
**LLM Task:** Analyze repo (README, code structure, package.json/pyproject.toml) + brand.yml inputs

**Generates:**
```
.brandforge/
├── strategy/
│   ├── mtp.md                 # Massive Transformative Purpose
│   ├── moonshots.md           # 3 moonshot goals with timelines
│   ├── positioning.md         # Market positioning & differentiation
│   ├── brand_personality.md   # Detailed personality profile
│   ├── brand_voice.md         # Tone, vocabulary, do/don't examples
│   ├── messaging.md           # Key messages, elevator pitches, taglines
│   ├── naming.md              # Name analysis & alternatives (if requested)
│   └── strategy_summary.json  # Machine-readable strategy for Phase 2
```

**Checkpoint:** Opens PR titled `[BrandForge] Phase 1: Brand Strategy` with rendered previews. Reviewer can comment with feedback; re-running the action incorporates feedback.

#### Phase 2: Design System Generation

**Trigger:** Phase 1 PR merged
**Combines:** LLM reasoning + deterministic design algorithms

**Generates:**
```
.brandforge/
├── tokens/
│   ├── colors.json            # W3C DTCG format
│   ├── typography.json        # Font families, scales, weights
│   ├── spacing.json           # Spacing scale
│   ├── elevation.json         # Shadow system
│   ├── border-radius.json     # Corner radius scale
│   ├── motion.json            # Animation timing & easing
│   ├── breakpoints.json       # Responsive breakpoints
│   └── _compiled/
│       ├── tokens.css         # CSS custom properties
│       ├── tokens.scss        # SCSS variables
│       ├── tokens.tailwind.js # Tailwind config
│       └── tokens.json        # Flat JSON
├── design_system/
│   ├── color_palette.md       # Visual color guide with rationale
│   ├── typography_spec.md     # Type specimen with pairings
│   ├── design_principles.md   # 3-5 design principles derived from strategy
│   └── accessibility.md       # WCAG compliance notes
```

**Color Generation Pipeline:**
1. LLM proposes color concepts based on strategy (e.g., "energetic blue with warm accent")
2. Adobe Leonardo generates accessible palette with proper contrast ratios
3. Extended palette (tints, shades, semantic colors) computed algorithmically
4. Dark mode variant auto-generated

**Typography Pipeline:**
1. LLM recommends font characteristics (geometric sans, humanist serif, etc.)
2. Font pairing algorithm selects from Google Fonts / open-source fonts
3. Type scale generated using modular scale ratios
4. Specimen sheet rendered as HTML

**Checkpoint:** PR with visual previews (color swatches, type specimens rendered as images).

#### Phase 3: Asset Generation

**Trigger:** Phase 2 PR merged
**Combines:** AI image generation + SVG processing + template engines

**Generates:**
```
.brandforge/
├── assets/
│   ├── 01_logo_suite/
│   │   ├── primary/
│   │   │   ├── logo-color.svg
│   │   │   ├── logo-black.svg
│   │   │   ├── logo-white.svg
│   │   │   └── logo-color.png (multiple sizes)
│   │   ├── variations/
│   │   │   ├── logo-horizontal.svg
│   │   │   ├── logo-vertical.svg
│   │   │   ├── logo-icon.svg        # Symbol/mark only
│   │   │   └── logo-wordmark.svg    # Text only
│   │   └── usage/
│   │       ├── clear-space.svg      # Clear space diagram
│   │       ├── minimum-size.svg     # Minimum size guide
│   │       └── misuse-examples.svg  # What NOT to do
│   ├── 02_colors/
│   │   ├── palette.ase             # Adobe Swatch Exchange
│   │   ├── palette.gpl             # GIMP palette
│   │   └── palette-preview.svg     # Visual swatch sheet
│   ├── 03_typography/
│   │   ├── fonts/                  # Downloaded font files (OTF/TTF/WOFF2)
│   │   └── specimen.html           # Interactive type specimen
│   ├── 04_patterns/
│   │   ├── pattern-primary.svg     # Brand pattern
│   │   ├── pattern-secondary.svg
│   │   └── texture.svg
│   ├── 05_icons/
│   │   ├── favicon.ico
│   │   ├── favicon.svg
│   │   ├── apple-touch-icon.png
│   │   ├── android-chrome-192.png
│   │   ├── android-chrome-512.png
│   │   └── og-image.png            # Social sharing image
│   ├── 06_templates/
│   │   ├── social/
│   │   │   ├── twitter-header.svg
│   │   │   ├── linkedin-banner.svg
│   │   │   ├── instagram-post.svg
│   │   │   └── og-template.svg
│   │   ├── print/
│   │   │   ├── business-card.svg
│   │   │   ├── letterhead.svg
│   │   │   └── envelope.svg
│   │   └── digital/
│   │       ├── email-signature.html
│   │       ├── slide-template.svg
│   │       └── readme-banner.svg
│   └── 07_mockups/
│       ├── business-card-mockup.png
│       ├── website-mockup.png
│       └── social-mockup.png
```

**Logo Generation Pipeline:**
1. LLM generates 5 logo concepts as detailed text descriptions + SVG code hints
2. AI model (Recraft V3 SVG or Flux) generates vector candidates
3. SVG cleanup and optimization (SVGO)
4. Automatic generation of all variations (color, B&W, white, horizontal, vertical)
5. PNG exports at standard sizes (16, 32, 64, 128, 256, 512, 1024px)

**Checkpoint:** PR with all assets as image previews. This is the most subjective checkpoint — expect iterations.

#### Phase 4: Brand Book Assembly

**Trigger:** Phase 3 PR merged
**Pure compilation:** No AI generation, just assembly

**Generates:**
```
.brandforge/
├── output/
│   ├── brand-book.pdf          # Complete brand guidelines document
│   ├── brand-book.html         # Interactive web version
│   ├── brand-kit.zip           # All assets in organized folders
│   ├── quick-reference.pdf     # 1-page brand cheat sheet
│   └── README.md               # How to use the brand kit
```

**Brand Book Sections:**
1. Cover (logo + brand name)
2. Table of Contents
3. Brand Story (MTP, mission, vision, moonshots)
4. Brand Values & Personality
5. Logo System (usage, variations, clear space, misuse)
6. Color System (palette, usage, accessibility)
7. Typography (fonts, hierarchy, specimens)
8. Imagery & Photography Guidelines
9. Patterns & Textures
10. Voice & Tone Guidelines
11. Digital Applications
12. Print Applications
13. Templates & Resources
14. Contact & Credits

---

## Tech Stack

### Core Pipeline

| Component | Tool | Why |
|---|---|---|
| Orchestration | GitHub Actions | Native to repos, free for public repos, approval gates built-in |
| LLM Gateway | LiteLLM / OpenRouter | Provider-agnostic — supports Claude, GPT, Gemini, Llama, Mistral |
| Color Generation | Adobe Leonardo (OSS) | Best-in-class accessible color generation |
| Typography | Google Fonts API + custom pairing | Free, open fonts with algorithmic pairing |
| Logo/SVG Gen | Recraft V3 SVG (Replicate) | Best current vector generation model |
| Design Tokens | Style Dictionary (Amazon OSS) | Industry standard token compilation |
| PDF Generation | Typst or WeasyPrint | Modern, programmable document layout |
| SVG Processing | SVGO + sharp | Optimization and rasterization |
| Template Engine | Handlebars/Mustache | Asset template rendering |
| Pattern Gen | Custom SVG algorithms | Deterministic, brand-aligned patterns |

### LLM Provider Configuration

```yaml
# Supports any provider via LiteLLM/OpenRouter
providers:
  openrouter:
    api_key: ${{ secrets.OPENROUTER_API_KEY }}
    models:
      strategy: "anthropic/claude-sonnet-4-6"  # Best for creative strategy
      design: "anthropic/claude-sonnet-4-6"    # Good for design reasoning
      copy: "anthropic/claude-sonnet-4-6"      # Tone and messaging

  anthropic:
    api_key: ${{ secrets.ANTHROPIC_API_KEY }}
    models:
      strategy: "claude-sonnet-4-6"

  ollama:  # Fully local, no API costs
    base_url: "http://localhost:11434"
    models:
      strategy: "llama3.3:70b"
      design: "llama3.3:70b"
```

### Claude Skill / OpenClaw Integration

BrandForge also ships as a **Claude Skill** and **OpenClaw AgentSkill** for interactive use:

```
brandforge-skill/
├── SKILL.md            # Claude Skill definition
├── prompts/
│   ├── strategy.md     # Strategy generation prompt
│   ├── design.md       # Design system prompt
│   └── review.md       # Self-review prompt
└── templates/
    └── brand.yml       # Starter template
```

When used as a Skill, the flow becomes conversational:
1. User provides project description
2. Claude generates brand.yml interactively
3. Each phase runs with inline review
4. Assets generated and delivered as files

---

## The Diamandis Abundance Framework Integration

This is what makes BrandForge different from generic brand generators. Every brand strategy starts with exponential thinking:

### MTP-First Branding

Traditional branding asks: "What do you do?"
BrandForge asks: **"What impossible thing are you making inevitable?"**

The strategy generation prompt is built around:

1. **Massive Transformative Purpose** — The brand's reason for existing, framed as a grand challenge
2. **Moonshot Goals** — 3 audacious milestones that, if achieved, would prove the MTP is working
3. **6Ds Analysis** — How the project maps to exponential growth patterns:
   - Digitized → Deceptive → Disruptive → Demonetized → Dematerialized → Democratized
4. **Exponential Tech Stack** — Which converging technologies power the vision
5. **Abundance Mindset** — Brand voice that defaults to possibility over scarcity

### Example: Strategy Output for a Climate Tech Project

```markdown
## Massive Transformative Purpose
"Making clean energy as free and abundant as sunlight."

## Moonshots
1. Power 1 million homes with zero-cost energy by 2030
2. Eliminate energy poverty in 10 countries by 2032
3. Make fossil fuel infrastructure economically obsolete by 2035

## 6Ds Mapping
- **Digitize:** Energy production becomes software-defined
- **Deceptive:** Looks like a small efficiency gain; actually restructures the grid
- **Disruptive:** Utility business models become untenable
- **Demonetize:** Energy cost approaches zero marginal cost
- **Dematerialize:** Centralized power plants replaced by distributed generation
- **Democratize:** Every building becomes a power plant

## Brand Voice Implication
Bold but not reckless. Scientific but accessible.
The tone of someone who has seen the future and is calmly building it.
```

---

## Folder Structure (The Open-Source Repo)

```
brandforge/
├── .github/
│   └── workflows/
│       ├── phase-1-strategy.yml
│       ├── phase-2-design.yml
│       ├── phase-3-assets.yml
│       ├── phase-4-assembly.yml
│       └── full-pipeline.yml        # Run all phases
├── src/
│   ├── cli/                         # CLI entry point
│   │   └── index.ts
│   ├── phases/
│   │   ├── strategy/
│   │   │   ├── analyzer.ts          # Repo analysis (README, code, package.json)
│   │   │   ├── mtp-generator.ts     # MTP & moonshot generation
│   │   │   ├── voice-generator.ts   # Brand voice & messaging
│   │   │   └── prompts/             # LLM prompt templates
│   │   ├── design/
│   │   │   ├── color-engine.ts      # Leonardo integration
│   │   │   ├── typography-engine.ts # Font pairing & scale
│   │   │   ├── token-compiler.ts    # Style Dictionary integration
│   │   │   └── prompts/
│   │   ├── assets/
│   │   │   ├── logo-generator.ts    # AI logo generation + processing
│   │   │   ├── pattern-generator.ts # SVG pattern creation
│   │   │   ├── icon-generator.ts    # Favicons & app icons
│   │   │   ├── template-engine.ts   # Social/print templates
│   │   │   └── mockup-engine.ts     # Composite mockups
│   │   └── assembly/
│   │       ├── pdf-builder.ts       # Brand book PDF generation
│   │       ├── html-builder.ts      # Web version
│   │       └── packager.ts          # ZIP asset kit
│   ├── llm/
│   │   ├── provider.ts              # LiteLLM/OpenRouter abstraction
│   │   ├── anthropic.ts
│   │   ├── openai.ts
│   │   └── ollama.ts
│   ├── schema/
│   │   └── brand-yml.schema.json    # JSON Schema for brand.yml validation
│   └── utils/
│       ├── svg.ts                   # SVG processing utilities
│       ├── color.ts                 # Color manipulation
│       └── fonts.ts                 # Font download & management
├── skill/                           # Claude Skill package
│   ├── SKILL.md
│   └── prompts/
├── openclaw/                        # OpenClaw AgentSkill
│   └── skill.yml
├── templates/                       # Output templates
│   ├── brand-book/
│   ├── social/
│   └── print/
├── examples/
│   ├── climate-tech/
│   │   ├── brand.yml
│   │   └── .brandforge/             # Generated output example
│   └── dev-tools/
│       ├── brand.yml
│       └── .brandforge/
├── docs/
│   ├── getting-started.md
│   ├── configuration.md
│   ├── providers.md
│   └── contributing.md
├── brand.yml.example                # Starter template
├── package.json
├── tsconfig.json
├── LICENSE                          # MIT
└── README.md
```

---

## Usage

### Quick Start (CLI)

```bash
# Install
npm install -g brandforge

# Initialize in your project
cd your-project
brandforge init          # Creates brand.yml with guided prompts

# Generate (interactive mode with checkpoints)
brandforge generate      # Runs all phases with review after each

# Generate specific phase
brandforge generate --phase strategy
brandforge generate --phase design
brandforge generate --phase assets
brandforge generate --phase assemble

# Use specific LLM
brandforge generate --provider openrouter --model anthropic/claude-sonnet-4-6
brandforge generate --provider ollama --model llama3.3:70b
```

### GitHub Actions (CI/CD)

```yaml
# .github/workflows/brandforge.yml
name: BrandForge Pipeline
on:
  push:
    paths: ['brand.yml']
  workflow_dispatch:
    inputs:
      phase:
        description: 'Phase to run'
        required: false
        default: 'all'
        type: choice
        options: [all, strategy, design, assets, assemble]
      feedback:
        description: 'Feedback from previous phase'
        required: false
        type: string

jobs:
  brandforge:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: brandforge/action@v1
        with:
          phase: ${{ inputs.phase || 'all' }}
          feedback: ${{ inputs.feedback }}
          llm_api_key: ${{ secrets.OPENROUTER_API_KEY }}
          image_api_key: ${{ secrets.REPLICATE_API_KEY }}
          auto_pr: true  # Creates PR for each phase
```

### As a Claude Skill

```
User: "I'm building a developer tool for API testing. Here's my repo: github.com/example/apitester. Create a brand identity for it."

Claude (with BrandForge skill):
→ Analyzes the repo
→ Generates brand.yml interactively
→ Runs each phase with inline preview
→ Delivers complete brand kit as files
```

---

## Implementation Roadmap

### Phase 0: Foundation (Week 1-2)
- [ ] Set up TypeScript monorepo
- [ ] Implement `brand.yml` schema + validation
- [ ] Build LLM abstraction layer (OpenRouter/LiteLLM)
- [ ] Create repo analyzer (README, package.json, code scanning)

### Phase 1: Strategy Engine (Week 3-4)
- [ ] MTP generator with Diamandis framework
- [ ] Brand voice & personality generator
- [ ] Moonshot goal generator
- [ ] Messaging framework generator
- [ ] PR output formatting

### Phase 2: Design Engine (Week 5-6)
- [ ] Leonardo color engine integration
- [ ] Typography pairing algorithm
- [ ] Design token generation (W3C DTCG)
- [ ] Style Dictionary compilation pipeline
- [ ] Visual preview generation

### Phase 3: Asset Engine (Week 7-9)
- [ ] Logo generation pipeline (Recraft/Flux)
- [ ] SVG processing and variation generation
- [ ] Pattern/texture generation
- [ ] Favicon and icon generation
- [ ] Social media template engine
- [ ] Print template engine (business card, letterhead)

### Phase 4: Assembly & Polish (Week 10-11)
- [ ] Brand book PDF generation (Typst)
- [ ] Interactive HTML brand guide
- [ ] Asset packaging (ZIP)
- [ ] Quick reference card

### Phase 5: Distribution (Week 12)
- [ ] GitHub Action packaging
- [ ] Claude Skill packaging
- [ ] OpenClaw AgentSkill packaging
- [ ] npm CLI publishing
- [ ] Documentation site
- [ ] Example brand kits (3 different industries)

---

## Contributing

BrandForge is built for the community. Key areas where contributions matter:

- **Prompt engineering** — Better strategy and design prompts
- **Design algorithms** — Color theory, typography pairing, layout
- **Template design** — Social media, print, and digital templates
- **LLM providers** — Adding new provider integrations
- **Industry presets** — Pre-configured brand.yml templates for specific industries
- **Accessibility** — Ensuring all generated assets meet WCAG standards
- **Localization** — Brand voice generation in multiple languages

---

## License

MIT — Use it, fork it, brand with it.

---

*Built with abundance thinking. Inspired by Peter Diamandis and the Abundance 360 community.*
*"The best way to predict the future is to create it." — Peter Diamandis*
