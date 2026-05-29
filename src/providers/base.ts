import type { AIProviderId, ConversationExtract, StructuredMemory } from "~types"

export interface ProviderRequest {
  extract: ConversationExtract
  prompt: string
  apiKey: string
  model: string
}

export interface AIProvider {
  id: Exclude<AIProviderId, "local">
  label: string
  defaultModel: string
  compress(request: ProviderRequest): Promise<StructuredMemory>
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: AIProviderId,
    public readonly status?: number
  ) {
    super(message)
    this.name = "ProviderError"
  }
}

export async function parseJsonResponse(response: Response, provider: AIProviderId): Promise<unknown> {
  if (!response.ok) {
    throw new ProviderError(`Provider request failed with ${response.status}`, provider, response.status)
  }
  return response.json()
}
