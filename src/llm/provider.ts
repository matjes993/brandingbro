/**
 * LLM Provider Abstraction Layer
 *
 * Supports: OpenRouter, Anthropic, OpenAI, Ollama, and custom endpoints.
 * All providers use the OpenAI-compatible chat completions format.
 */

import OpenAI from "openai";
import type {
  LLMProviderInterface,
  LLMMessage,
  LLMResponse,
  LLMChatOptions,
  PipelineConfig,
  LLMProvider,
} from "../types.js";

const PROVIDER_CONFIGS: Record<
  LLMProvider,
  { baseURL: string; envKey: string }
> = {
  openrouter: {
    baseURL: "https://openrouter.ai/api/v1",
    envKey: "OPENROUTER_API_KEY",
  },
  anthropic: {
    baseURL: "https://api.anthropic.com/v1",
    envKey: "ANTHROPIC_API_KEY",
  },
  openai: {
    baseURL: "https://api.openai.com/v1",
    envKey: "OPENAI_API_KEY",
  },
  ollama: {
    baseURL: "http://localhost:11434/v1",
    envKey: "",
  },
  custom: {
    baseURL: process.env.LLM_BASE_URL || "http://localhost:8000/v1",
    envKey: "LLM_API_KEY",
  },
};

export function createLLMProvider(config: PipelineConfig): LLMProviderInterface {
  return new UnifiedLLMProvider(config.llm_provider, config.llm_model);
}

class UnifiedLLMProvider implements LLMProviderInterface {
  private client: OpenAI;
  private model: string;
  readonly name: string;

  constructor(provider: LLMProvider, model: string) {
    const providerConfig = PROVIDER_CONFIGS[provider];
    const apiKey = providerConfig.envKey
      ? process.env[providerConfig.envKey] || ""
      : "not-needed";

    this.client = new OpenAI({
      baseURL: providerConfig.baseURL,
      apiKey,
      defaultHeaders:
        provider === "openrouter"
          ? {
              "HTTP-Referer": "https://github.com/brandingbro/brandingbro",
              "X-Title": "BrandingBro",
            }
          : undefined,
    });

    this.model = model;
    this.name = `${provider}/${model}`;
  }

  async chat(
    messages: LLMMessage[],
    options: LLMChatOptions = {}
  ): Promise<LLMResponse> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens ?? 4096,
      ...(options.json_mode
        ? { response_format: { type: "json_object" } }
        : {}),
    });

    const choice = response.choices[0];

    return {
      content: choice?.message?.content || "",
      model: response.model,
      usage: response.usage
        ? {
            input_tokens: response.usage.prompt_tokens,
            output_tokens: response.usage.completion_tokens,
          }
        : undefined,
    };
  }
}
