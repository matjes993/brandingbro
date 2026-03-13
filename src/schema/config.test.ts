import { describe, it, expect } from "vitest";
import { validateBrandConfig, BrandConfigSchema } from "./config.js";

describe("BrandConfigSchema", () => {
  it("validates a minimal config", () => {
    const config = validateBrandConfig({
      project: {
        name: "TestBrand",
        description: "A test project",
      },
    });

    expect(config.project.name).toBe("TestBrand");
    expect(config.pipeline.llm_provider).toBe("openrouter");
    expect(config.pipeline.auto_approve).toBe(false);
  });

  it("validates a full config", () => {
    const config = validateBrandConfig({
      project: {
        name: "SolarMesh",
        tagline: "The energy internet",
        description: "Peer-to-peer energy trading platform",
        repo: "https://github.com/example/solarmesh",
      },
      abundance: {
        mtp: "Making clean energy as free as sunlight",
        moonshots: ["Power 1M homes by 2030"],
        six_ds: {
          digitize: "Energy becomes software-defined",
        },
        exponential_tech: ["blockchain", "IoT"],
      },
      personality: {
        traits: ["bold", "optimistic"],
        archetypes: ["Explorer"],
      },
      preferences: {
        style: "tech-forward",
        color_mood: "energetic warmth",
        industry: "clean energy",
        inspirations: ["Stripe", "Patagonia"],
      },
      pipeline: {
        llm_provider: "anthropic",
        llm_model: "claude-sonnet-4-6",
        image_provider: "replicate",
        image_model: "recraft-v3-svg",
        auto_approve: false,
        output_formats: {
          brand_book: ["pdf", "html"],
          tokens: ["css", "json"],
          logos: ["svg", "png"],
          templates: [],
        },
      },
    });

    expect(config.abundance.mtp).toBe(
      "Making clean energy as free as sunlight"
    );
    expect(config.personality.traits).toContain("bold");
    expect(config.pipeline.llm_provider).toBe("anthropic");
  });

  it("rejects config without project name", () => {
    expect(() =>
      validateBrandConfig({
        project: {
          description: "Missing name",
        },
      })
    ).toThrow("Invalid brand.yml");
  });

  it("rejects config without project description", () => {
    expect(() =>
      validateBrandConfig({
        project: {
          name: "TestBrand",
        },
      })
    ).toThrow("Invalid brand.yml");
  });

  it("fills defaults for optional fields", () => {
    const config = validateBrandConfig({
      project: {
        name: "Test",
        description: "Test project",
      },
    });

    expect(config.abundance.mtp).toBe("");
    expect(config.abundance.moonshots).toEqual([]);
    expect(config.personality.traits).toEqual([]);
    expect(config.preferences.inspirations).toEqual([]);
    expect(config.pipeline.output_formats.brand_book).toEqual(["pdf", "html"]);
  });
});
