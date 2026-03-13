/**
 * Strategy Phase — LLM Prompt Templates
 *
 * Built around Peter Diamandis' Abundance 360 frameworks:
 * - Massive Transformative Purpose (MTP)
 * - Moonshot thinking (10x, not 10%)
 * - 6Ds of Exponential Organizations
 * - Abundance mindset over scarcity
 */

import type { BrandConfig } from "../../types.js";

export function buildStrategySystemPrompt(): string {
  return `You are a world-class brand strategist who combines Silicon Valley's boldest thinking with the rigor of a top-tier agency like Pentagram or Collins.

Your approach is rooted in Peter Diamandis' Abundance 360 philosophy:
- Every brand starts with a Massive Transformative Purpose (MTP) — the grand, audacious reason it exists
- Goals are framed as Moonshots — 10x improvements, not 10% increments
- Growth is analyzed through the 6Ds: Digitize, Deceptive, Disruptive, Demonetize, Dematerialize, Democratize
- The default worldview is abundance, not scarcity — technology enables more for everyone

You write with clarity, conviction, and zero corporate fluff. Your brand strategies read like manifestos, not memos.

FORMATTING RULES:
- Write in Markdown
- Use clear headers and sections
- Include concrete examples, not abstract platitudes
- Every section should be actionable — someone should be able to read it and immediately apply it
- Keep it bold but grounded — audacious goals backed by clear logic`;
}

export function buildStrategyUserPrompt(
  config: BrandConfig,
  repoContext: string,
  focus: "mtp" | "six_ds" | "positioning"
): string {
  const projectContext = `
## Project Context
**Name:** ${config.project.name}
**Tagline:** ${config.project.tagline || "(not set)"}
**Description:** ${config.project.description}
${config.project.repo ? `**Repo:** ${config.project.repo}` : ""}
${config.project.website ? `**Website:** ${config.project.website}` : ""}

## Audience
**Primary:** ${config.audience.primary || "(to be defined)"}
**Secondary:** ${config.audience.secondary || "(to be defined)"}
**Psychographic:** ${config.audience.psychographic || "(to be defined)"}

## Personality
**Traits:** ${config.personality.traits?.join(", ") || "(to be defined)"}
**Archetypes:** ${config.personality.archetypes?.join(", ") || "(to be defined)"}

## Industry & Style
**Industry:** ${config.preferences.industry || "(to be defined)"}
**Style:** ${config.preferences.style || "(to be defined)"}
**Inspirations:** ${config.preferences.inspirations?.join(", ") || "none specified"}

## Exponential Tech
${config.abundance.exponential_tech?.join(", ") || "(to be identified)"}

${repoContext ? `## Repository Context\n${repoContext}` : ""}`;

  if (focus === "mtp") {
    const existingMtp = config.abundance.mtp;
    const existingMoonshots = config.abundance.moonshots?.filter(Boolean);

    return `${projectContext}

## Task: Generate MTP & Moonshots

${existingMtp ? `The founder has proposed this MTP: "${existingMtp}". Refine it, strengthen it, and build upon it.` : "Generate a Massive Transformative Purpose for this project."}

${existingMoonshots?.length ? `Existing moonshot ideas:\n${existingMoonshots.map((m) => `- ${m}`).join("\n")}\nRefine these and add any missing.` : "Generate 3 moonshot goals."}

### Requirements:

**MTP (Massive Transformative Purpose):**
- One powerful sentence that captures why this project must exist
- Should feel like a rallying cry, not a mission statement
- Should be audacious enough to attract believers, specific enough to guide decisions
- Follow Peter Diamandis' format: verb + massive scope (e.g., "Making [X] as [abundant/free/accessible] as [Y]")

**Moonshots (3 goals):**
For each moonshot, provide:
- **Goal:** A specific, measurable, audacious objective (10x thinking)
- **Timeline:** A bold but defensible deadline
- **Key Metric:** The single number that proves you're on track
- **Why 10x:** Why this can't be achieved with incremental thinking

**Brand North Star:**
Write a 2-3 sentence "North Star" paragraph that ties the MTP and moonshots together into a brand narrative. This becomes the opening paragraph of the brand book.`;
  }

  if (focus === "six_ds") {
    const existing = config.abundance.six_ds;

    return `${projectContext}

## Task: 6Ds Exponential Growth Analysis

Analyze this project through Peter Diamandis' 6Ds framework. This analysis will inform the brand's positioning and narrative.

${existing?.digitize ? `Founder's initial thoughts:\n- Digitize: ${existing.digitize}\n- Deceptive: ${existing.deceptive}\n- Disruptive: ${existing.disruptive}\n- Demonetize: ${existing.demonetize}\n- Dematerialize: ${existing.dematerialize}\n- Democratize: ${existing.democratize}` : "Analyze from scratch based on the project description."}

### For each D, provide:

1. **Digitize:** How does this project convert something physical/analog into digital? What information stream does it create?

2. **Deceptive:** Why might people underestimate this? What makes early growth look unimpressive while exponential potential builds underneath?

3. **Disruptive:** What existing industry, business model, or behavior does this displace? Who should be worried?

4. **Demonetize:** What currently costs money that this makes free or nearly free? What economic model does it break?

5. **Dematerialize:** What physical product, infrastructure, or resource does this replace with software/data?

6. **Democratize:** Who gains access that was previously excluded? What was once elite that becomes universal?

### Also include:

**Exponential Trajectory:** A narrative paragraph describing the full S-curve journey — from barely noticeable to world-changing.

**Brand Implication:** For each D, write one sentence about how this should influence the brand's tone, messaging, or visual identity.`;
  }

  // Positioning
  return `${projectContext}

## Task: Brand Positioning

Create a comprehensive brand positioning framework.

### Sections to generate:

**1. Category Definition**
What category does this brand create or compete in? If it defies existing categories, define the new one.

**2. Positioning Statement**
Follow the format: "For [target audience] who [need/pain], [Brand] is the [category] that [key benefit] because [reason to believe]."

**3. Differentiation Matrix**
What makes this genuinely different? Not "better" — different. Compare against 3-4 closest alternatives on the dimensions that matter most.

**4. Value Proposition Canvas**
- **Jobs to be done:** What is the user actually trying to accomplish?
- **Pains:** What frustrates them about current solutions?
- **Gains:** What does success look like for them?
- **Pain relievers:** How does this project eliminate specific pains?
- **Gain creators:** How does it create specific gains?

**5. Brand Essence**
Distill the brand down to 3 words or fewer. This is the emotional core — not a tagline, but the feeling the brand should evoke in every interaction.

**6. Competitive Moat**
What makes this defensible over time? How does the brand itself become a moat?`;
}

export function buildVoicePrompt(
  config: BrandConfig,
  repoContext: string
): string {
  return `## Project Context
**Name:** ${config.project.name}
**Description:** ${config.project.description}
**Traits:** ${config.personality.traits?.join(", ") || "(to be defined)"}
**Archetypes:** ${config.personality.archetypes?.join(", ") || "(to be defined)"}
**Audience:** ${config.audience.primary || "(to be defined)"}
**Industry:** ${config.preferences.industry || "(to be defined)"}

${repoContext ? `## Repository Context\n${repoContext}` : ""}

## Task: Brand Voice & Tone Guidelines

Create a comprehensive brand voice guide that anyone on the team can use to write on-brand content.

### Sections:

**1. Voice Personality**
If this brand were a person, describe them. Age, demeanor, how they enter a room, how they speak to strangers vs. friends. Be vivid and specific.

**2. Tone Spectrum**
Define the brand's tone across 4-5 dimensions:
- Formal ←→ Casual
- Serious ←→ Playful
- Respectful ←→ Irreverent
- Enthusiastic ←→ Matter-of-fact
- Technical ←→ Accessible

Place the brand on each spectrum with explanation.

**3. Writing Principles (5 rules)**
Concrete rules like "Lead with the benefit, not the feature" or "Never use passive voice in headlines."

**4. Vocabulary Guide**
- **Words we love:** 10-15 words that embody the brand
- **Words we avoid:** 10-15 words that feel off-brand
- **Jargon policy:** When to use technical language vs. plain language

**5. Voice Examples**
For each of these contexts, write a "Good" and "Bad" example:
- Homepage headline
- Error message
- Social media post
- Email subject line
- Documentation paragraph
- Changelog entry

**6. Abundance Lens**
How does the Abundance 360 mindset show up in writing? Provide guidelines for framing challenges as opportunities, using possibility-first language, and maintaining bold optimism without sounding naive.`;
}

export function buildMessagingPrompt(
  config: BrandConfig,
  repoContext: string
): string {
  return `## Project Context
**Name:** ${config.project.name}
**Tagline:** ${config.project.tagline || "(to be created)"}
**Description:** ${config.project.description}
**MTP:** ${config.abundance.mtp || "(see strategy docs)"}
**Audience:** ${config.audience.primary || "(to be defined)"}

${repoContext ? `## Repository Context\n${repoContext}` : ""}

## Task: Messaging Framework

Create a complete messaging toolkit.

### Sections:

**1. Tagline Options (5 options)**
For each, provide:
- The tagline
- Why it works
- Best use context (homepage, social, events, etc.)

Taglines should be 2-7 words, memorable, and tie back to the MTP.

**2. Elevator Pitches**
- **10-second version:** One sentence you'd say at a party
- **30-second version:** What you'd say in an elevator
- **60-second version:** A proper introduction with context and vision

**3. Key Messages (5)**
The non-negotiable points that should come across in every piece of communication. Each should be one clear sentence.

**4. Boilerplate**
A 2-3 sentence standard description for press releases, partner pages, and "About" sections.

**5. Story Arc**
The narrative structure for the brand story:
- **The Problem:** What's broken in the world?
- **The Insight:** What did the founders see that others missed?
- **The Solution:** What does the project do about it?
- **The Vision:** What does the world look like if this succeeds?

**6. Social Proof Framework**
Templates for different types of proof points:
- User testimonial format
- Metric highlight format
- Partnership announcement format
- Milestone celebration format`;
}
