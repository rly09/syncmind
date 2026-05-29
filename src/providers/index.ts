import { geminiProvider } from "~providers/gemini"
import { groqProvider } from "~providers/groq"
import { openAIProvider } from "~providers/openai"
import { openRouterProvider } from "~providers/openrouter"
import type { AIProvider, ProviderRequest } from "~providers/base"
import type { AIProviderId, ConversationExtract, StructuredMemory } from "~types"
import { cleanText } from "~utils/text"

export const AI_PROVIDERS: Record<Exclude<AIProviderId, "local">, AIProvider> = {
  openai: openAIProvider,
  groq: groqProvider,
  gemini: geminiProvider,
  openrouter: openRouterProvider
}

export function getProvider(id: AIProviderId): AIProvider | null {
  return id === "local" ? null : AI_PROVIDERS[id]
}

export async function runProvider(id: AIProviderId, request: ProviderRequest): Promise<StructuredMemory> {
  const provider = getProvider(id)
  if (!provider) return localCompress(request.extract)
  return provider.compress(request)
}

export function localCompress(extract: ConversationExtract): StructuredMemory {
  const messages = extract.messages
  const latestUser = [...messages].reverse().find((message) => message.role === "user")?.content ?? ""
  const codeBlocks = messages.flatMap((message) => message.codeBlocks ?? []).slice(-6)
  const important = messages
    .slice(-10)
    .map((message) => `${message.role}: ${cleanText(message.content).slice(0, 420)}`)
    .filter(Boolean)

  return {
    title: extract.title || "Transferred AI conversation",
    project: inferProject(messages.map((message) => message.content).join("\n")),
    goal: latestUser.slice(0, 280),
    current_problem: latestUser.slice(0, 500),
    important_context: important,
    decisions_made: inferLines(messages, /(decided|use |keep |switch|prefer|chosen|agreed)/i, 6),
    code_context: codeBlocks.map((block) => block.slice(0, 900)),
    pending_tasks: inferLines(messages, /(todo|next|pending|fix|blocked|unresolved|remaining)/i, 8),
    user_preferences: inferLines(messages, /(prefer|avoid|must|should|style|tone|requirement)/i, 8),
    recommended_next_prompt: latestUser || "Continue from the structured context and propose the next best step."
  }
}

function inferProject(text: string): string {
  const match = text.match(/(?:project|app|extension|repo|site)\s+(?:called|named)?\s*["']?([A-Z][\w -]{2,60})/i)
  return match?.[1]?.trim() ?? ""
}

function inferLines(messages: ConversationExtract["messages"], pattern: RegExp, limit: number): string[] {
  return messages
    .flatMap((message) => cleanText(message.content).split(/\n|\. /))
    .filter((line) => pattern.test(line))
    .map((line) => line.slice(0, 260))
    .slice(-limit)
}
