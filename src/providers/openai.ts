import type { AIProvider, ProviderRequest } from "~providers/base"
import { parseJsonResponse, ProviderError } from "~providers/base"
import type { StructuredMemory } from "~types"
import { safeJsonParse } from "~utils/text"

export const openAIProvider: AIProvider = {
  id: "openai",
  label: "OpenAI",
  defaultModel: "gpt-4o-mini",
  async compress({ apiKey, model, prompt }: ProviderRequest): Promise<StructuredMemory> {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }]
      })
    })
    const json = (await parseJsonResponse(response, "openai")) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = json.choices?.[0]?.message?.content ?? ""
    const parsed = safeJsonParse<StructuredMemory>(content)
    if (!parsed) throw new ProviderError("OpenAI returned invalid JSON", "openai")
    return parsed
  }
}
