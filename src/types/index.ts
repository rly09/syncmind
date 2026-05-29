export type PlatformId = "chatgpt" | "claude" | "gemini" | "perplexity" | "unknown"

export type MessageRole = "user" | "assistant"

export type AIProviderId = "openai" | "groq" | "gemini" | "openrouter" | "local"

export interface PlatformDefinition {
  id: Exclude<PlatformId, "unknown">
  name: string
  hostnameMatches: string[]
  url: string
  inputSelectors: string[]
}

export interface ConversationMessage {
  role: MessageRole
  content: string
  timestamp?: string
  codeBlocks?: string[]
}

export interface ConversationExtract {
  platform: PlatformId
  url: string
  title: string
  messages: ConversationMessage[]
  extractedAt: string
}

export interface StructuredMemory {
  title: string
  project: string
  goal: string
  current_problem: string
  important_context: string[]
  decisions_made: string[]
  code_context: string[]
  pending_tasks: string[]
  user_preferences: string[]
  recommended_next_prompt: string
}

export interface CompressionResult {
  memory: StructuredMemory
  prompt: string
  sourceTokenEstimate: number
  compressedTokenEstimate: number
  compressionRatio: number
  provider: AIProviderId
  generatedAt: string
}

export interface ProviderSettings {
  provider: AIProviderId
  apiKeys: Partial<Record<Exclude<AIProviderId, "local">, string>>
  models: Partial<Record<Exclude<AIProviderId, "local">, string>>
  autoSubmit: boolean
}

export interface TransferRecord {
  id: string
  from: PlatformId
  to: PlatformId
  title: string
  createdAt: string
  sourceUrl: string
  result: CompressionResult
}

export interface ConversationStats {
  messageCount: number
  userMessages: number
  assistantMessages: number
  codeBlockCount: number
  tokenEstimate: number
}

export interface HealthScore {
  score: number
  label: "light" | "healthy" | "dense" | "overloaded"
  notes: string[]
}
