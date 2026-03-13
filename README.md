# 🎨 BrandingBro

**Turn your GitHub repo into a complete brand identity.**

BrandingBro is an open-source Brand-as-Code CI/CD pipeline. Push a `brand.yml` config to your repo and get back a professional brand book with all assets — strategy, design system, logos, templates, and guidelines — with human review checkpoints at every stage.

Built on the **Peter Diamandis Abundance 360** framework: every brand starts with a Massive Transformative Purpose, not a color picker.

```
brand.yml → Strategy → Design System → Visual Assets → Brand Book
              ↓              ↓               ↓              ↓
          [PR Review]   [PR Review]     [PR Review]    [Final Review]
```

## Quick Start

```bash
# Install
npm install -g brandingbro

# Initialize in your project
cd your-project
brandingbro init --name "MyProject"

# Edit brand.yml with your project details, then:
brandingbro generate
```

## What You Get

```
.brandingbro/
├── strategy/           # MTP, moonshots, brand voice, messaging, positioning
├── design/             # Color system, typography, design principles
├── tokens/             # W3C DTCG design tokens (JSON, CSS, SCSS, Tailwind)
├── assets/
│   ├── 01_logo_suite/  # Logo SVGs + PNG exports
│   ├── 02_colors/      # Color palette swatches
│   ├── 03_typography/  # Font files + specimens
│   ├── 04_patterns/    # Brand patterns
│   ├── 05_icons/       # Favicons + app icons
│   ├── 06_templates/   # Social media, print, digital templates
│   └── 07_mockups/     # Business card, letterhead mockups
└── output/
    ├── brand-book.html     # Interactive brand guidelines
    ├── quick-reference.html # One-page cheat sheet
    └── brand-kit.zip       # Everything, packaged
```

## The Abundance Framework

Traditional branding asks: *"What do you do?"*
BrandingBro asks: **"What impossible thing are you making inevitable?"**

Every brand strategy starts with:

1. **Massive Transformative Purpose (MTP)** — Your grand, audacious reason for existing
2. **Moonshot Goals** — 3 audacious milestones (10x thinking, not 10%)
3. **6Ds Analysis** — How your project maps to exponential growth
4. **Abundance Mindset** — Brand voice that defaults to possibility, not scarcity

## Configuration

All configuration lives in a single `brand.yml`:

```yaml
project:
  name: "MyProject"
  tagline: "One-line pitch"
  description: "What you're building and why it matters"

abundance:
  mtp: "Making [X] as [abundant] as [Y]"
  moonshots:
    - "Goal 1 by 2030"
    - "Goal 2 by 2032"

personality:
  traits: [bold, optimistic, accessible]
  archetypes: [Explorer, Creator]

preferences:
  style: "tech-forward but warm"
  color_mood: "energetic with depth"
  industry: "climate tech"
  inspirations: [Stripe, Patagonia, Linear]

pipeline:
  llm_provider: "openrouter"  # or: anthropic, openai, ollama
  llm_model: "anthropic/claude-sonnet-4-6"
```

See [brand.yml.example](brand.yml.example) for a complete template.

## LLM Providers

BrandingBro is LLM-agnostic. Set your provider in `brand.yml`:

| Provider | Config | Env Variable |
|---|---|---|
| OpenRouter | `llm_provider: "openrouter"` | `OPENROUTER_API_KEY` |
| Anthropic | `llm_provider: "anthropic"` | `ANTHROPIC_API_KEY` |
| OpenAI | `llm_provider: "openai"` | `OPENAI_API_KEY` |
| Ollama (local) | `llm_provider: "ollama"` | None needed |
| Custom | `llm_provider: "custom"` | `LLM_BASE_URL` + `LLM_API_KEY` |

## CI/CD Mode (GitHub Actions)

Add the workflow to your repo and BrandingBro runs automatically:

```yaml
# .github/workflows/brandingbro.yml — included in this repo
# Triggers on: push to brand.yml, or manual dispatch
# Creates PRs for each phase with visual previews
```

Set your API keys as GitHub Secrets (`OPENROUTER_API_KEY`, etc.) and push your `brand.yml`.

## CLI Commands

```bash
brandingbro init                          # Create brand.yml template
brandingbro generate                      # Run full pipeline
brandingbro generate --phase strategy     # Run specific phase
brandingbro generate --phase design       # ...
brandingbro generate --phase assets       # ...
brandingbro generate --phase assembly     # ...
brandingbro generate --feedback "make the colors warmer"
brandingbro generate --dry-run            # Preview without running
brandingbro validate                      # Check brand.yml syntax
```

## Programmatic API

```typescript
import { BrandingBro } from "brandingbro";

const pipeline = await BrandingBro.fromFile("brand.yml");
const results = await pipeline.run({ phase: "strategy" });

console.log(results[0].files); // Generated files
```

## Tech Stack

- **Orchestration:** GitHub Actions with PR approval gates
- **LLM:** Any OpenAI-compatible API via unified provider
- **Color:** Adobe Leonardo (accessible palettes) + custom algorithms
- **Typography:** Google Fonts with algorithmic pairing
- **Design Tokens:** W3C DTCG spec, compiled via Style Dictionary
- **SVG:** LLM generation + SVGO optimization
- **Brand Book:** HTML + PDF (Typst/WeasyPrint)

## Contributing

BrandingBro is built for the community. Key areas where contributions matter:

- **Prompt engineering** — Better strategy and design prompts
- **Design algorithms** — Color theory, typography pairing, layout
- **Template design** — Social media, print, and digital templates
- **LLM providers** — Adding new provider integrations
- **Industry presets** — Pre-configured templates for specific industries
- **Accessibility** — Ensuring all assets meet WCAG standards

## License

MIT

---

*Built with abundance thinking. Inspired by Peter Diamandis and the Abundance 360 community.*

*"The best way to predict the future is to create it."*
