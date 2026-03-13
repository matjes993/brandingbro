# BrandForge — Research: Tools, Sources & Building Blocks

This document captures all discovered open-source tools, APIs, and frameworks that BrandForge can integrate with or build upon.

---

## Existing Brand Automation Tools (GitHub)

| Tool | Stars | What It Does | Limitation | URL |
|---|---|---|---|---|
| **Dembrandt** | ~1,300 | Extracts design systems from any website (colors, typography, logos) | Extraction only, no generation | [github.com/dembrandt](https://github.com/dembrandt/dembrandt) |
| **BranGen** | Low | AI-driven brand generation from prompts | Limited docs, unclear completeness | [github.com/SamraajThack/BranGen](https://github.com/SamraajThack/BranGen) |
| **BrandKit** | Low | Generates 25+ asset formats from a single image | Asset resizing only, no strategy | [github.com/fabriziosalmi/brandkit](https://github.com/fabriziosalmi/brandkit) |
| **LogoCreator** | 5,300 | Open-source logo generator using Flux Pro 1.1 | Raster output, no full brand system | [github.com/Nutlope/logocreator](https://github.com/Nutlope/logocreator) |
| **Figmagic** | ~853 | Generates design tokens from Figma documents | Requires Figma as source | [github.com/mikaelvesavuori/figmagic](https://github.com/mikaelvesavuori/figmagic) |

## Design Token Ecosystem

| Tool | Purpose | URL |
|---|---|---|
| **Style Dictionary (Amazon)** | Industry-standard token compilation (JSON → CSS/SCSS/JS/iOS/Android) | [styledictionary.com](https://styledictionary.com/) |
| **W3C DTCG Spec** | First stable design token standard (Oct 2025) | [designtokens.org](https://www.designtokens.org/) |
| **Tokens Studio** | Figma plugin + GitHub sync for design tokens | [tokens.studio](https://tokens.studio/) |
| **Diez** | TypeScript design token framework | [diez.org](https://diez.org/) |
| **brand.yml** | YAML-based brand codification (Posit-Dev) | [posit-dev.github.io/brand-yml](https://posit-dev.github.io/brand-yml/) |
| **Awesome Design Tokens** | Curated list of 50+ token tools | [github.com/sturobson/Awesome-Design-Tokens](https://github.com/sturobson/Awesome-Design-Tokens) |

## Color Generation

| Tool | Approach | URL |
|---|---|---|
| **Adobe Leonardo** (2.1k stars) | Accessible color palettes based on contrast ratios | [leonardocolor.io](https://leonardocolor.io/) |
| **Colormind** | Deep learning color palette generation (API) | [colormind.io](http://colormind.io/) |
| **The Color API** | Programmatic color scheme generation | [thecolorapi.com](https://www.thecolorapi.com/) |
| **Open Color** | Pre-generated UI color scheme (MIT) | [yeun.github.io/open-color](https://yeun.github.io/open-color/) |

## Typography & Font Pairing

| Tool | Approach | URL |
|---|---|---|
| **Fontjoy** | Deep learning font pairing | [fontjoy.com](https://fontjoy.com/) |
| **Typ.io** | Crowdsourced font pairing database | [typ.io](https://typ.io/) |
| **Specimen Builder** | Digital type specimen generator (Eleventy) | [typespecimens.xyz/builder](https://typespecimens.xyz/builder/) |

## Logo & SVG Generation APIs

| Tool | Output | URL |
|---|---|---|
| **Recraft V3 SVG** | High-quality vector generation (Replicate) | [replicate.com/recraft-ai/recraft-v3-svg](https://replicate.com/recraft-ai/recraft-v3-svg) |
| **SVGMaker API** | REST API, 14+ AI models | [svgmaker.io](https://svgmaker.io/) |
| **StarVector** | Open foundation model for SVG gen | [huggingface.co/starvector](https://huggingface.co/starvector/starvector-8b-im2svg) |
| **LogoAI API** | Commercial logo generation API | [logoai.com/logo-api](https://www.logoai.com/logo-api) |

## Asset Processing

| Tool | Purpose | URL |
|---|---|---|
| **SVGO** | SVG optimization | [github.com/svg/svgo](https://github.com/svg/svgo) |
| **Sharp** | Image processing/resizing (Node.js) | [sharp.pixelplumbing.com](https://sharp.pixelplumbing.com/) |
| **Material Maker** | Procedural texture/pattern generation (MIT) | [materialmaker.org](https://www.materialmaker.org/) |
| **RealFaviconGenerator** | Favicon for all platforms | [realfavicongenerator.net](https://realfavicongenerator.net/) |

## Workflow & Orchestration

| Tool | Purpose | URL |
|---|---|---|
| **GitHub Actions** | Native CI/CD with approval gates | [github.com/features/actions](https://github.com/features/actions) |
| **n8n** | Workflow automation with human-in-the-loop | [n8n.io](https://n8n.io/) |
| **Supernova** | Design system delivery with GitHub integration | [supernova.io](https://supernova.io/) |

## PDF & Document Generation

| Tool | Purpose | URL |
|---|---|---|
| **Typst** | Modern programmable document layout | [typst.app](https://typst.app/) |
| **WeasyPrint** | HTML/CSS to PDF (Python) | [weasyprint.org](https://weasyprint.org/) |

## Diamandis / Abundance Frameworks

| Framework | What It Is | URL |
|---|---|---|
| **Massive Transformative Purpose (MTP)** | Grand-scale vision for brand north star | [moonshotpirates.com/blog](https://moonshotpirates.com/blog/setting-a-goal-for-changing-the-world-massive-transformative-purpose/) |
| **6Ds of Exponential Organizations** | Growth pattern analysis for positioning | [diamandis.com](https://www.diamandis.com/blog/) |
| **Abundance 360** | CEO community and annual summit | [abundance360.com](https://www.abundance360.com/) |
| **XPRIZE Brand Manual** | Reference implementation of bold brand identity | [styleguide.xprize.org](https://styleguide.xprize.org/) |

## Agent Platforms

| Tool | What It Is | URL |
|---|---|---|
| **OpenClaw** | Open-source autonomous AI agent (191k stars) | [github.com/openclaw/openclaw](https://github.com/openclaw/openclaw) |
| **Claude Skills** | Packaged brand guidelines for Claude | [claude.com/resources](https://claude.com/resources/use-cases/package-your-brand-guidelines-in-a-skill) |

---

## Key Finding

No existing tool combines strategy generation + design system + asset creation + brand book assembly into a single automated pipeline. BrandForge fills this gap.
