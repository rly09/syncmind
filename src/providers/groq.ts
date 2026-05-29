import type { AIProvider, ProviderRequest } from "~providers/base"
import { parseJsonResponse, ProviderError } from "~providers/base"
import type { StructuredMemory } from "~types"
import { safeJsonParse } from "~utils/text"

export const groqProvider: AIProvider = {
  id: "groq",
  label: "Groq",
  defaultModel: "llama-3.1-70b-versatile",
  async compress({ apiKey, model, prompt }: ProviderRequest): Promise<StructuredMemory> {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
    const json = (await parseJsonResponse(response, "groq")) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const parsed = safeJsonParse<StructuredMemory>(json.choices?.[0]?.message?.content ?? "")
    if (!parsed) throw new ProviderError("Groq returned invalid JSON", "groq")
    return parsed
  }
}
