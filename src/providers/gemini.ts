import type { AIProvider, ProviderRequest } from "~providers/base"
import { parseJsonResponse, ProviderError } from "~providers/base"
import type { StructuredMemory } from "~types"
import { safeJsonParse } from "~utils/text"

export const geminiProvider: AIProvider = {
  id: "gemini",
  label: "Gemini",
  defaultModel: "gemini-1.5-flash",
  async compress({ apiKey, model, prompt }: ProviderRequest): Promise<StructuredMemory> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          },
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      }
    )
    const json = (await parseJsonResponse(response, "gemini")) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const parsed = safeJsonParse<StructuredMemory>(json.candidates?.[0]?.content?.parts?.[0]?.text ?? "")
    if (!parsed) throw new ProviderError("Gemini returned invalid JSON", "gemini")
    return parsed
  }
}
