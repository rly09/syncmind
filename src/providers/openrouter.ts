import type { AIProvider, ProviderRequest } from "~providers/base"
import { parseJsonResponse, ProviderError } from "~providers/base"
import type { StructuredMemory } from "~types"
import { safeJsonParse } from "~utils/text"

export const openRouterProvider: AIProvider = {
  id: "openrouter",
  label: "OpenRouter",
  defaultModel: "openai/gpt-4o-mini",
  async compress({ apiKey, model, prompt }: ProviderRequest): Promise<StructuredMemory> {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "chrome-extension://syncmind",
        "X-Title": "SyncMind"
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }]
      })
    })
    const json = (await parseJsonResponse(response, "openrouter")) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const parsed = safeJsonParse<StructuredMemory>(json.choices?.[0]?.message?.content ?? "")
    if (!parsed) throw new ProviderError("OpenRouter returned invalid JSON", "openrouter")
    return parsed
  }
}
