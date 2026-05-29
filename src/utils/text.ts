import type { ConversationMessage, ConversationStats, HealthScore } from "~types"

const TECHNICAL_TERMS = [
  "api",
  "bug",
  "code",
  "component",
  "database",
  "error",
  "exception",
  "function",
  "hook",
  "interface",
  "migration",
  "model",
  "prompt",
  "schema",
  "service",
  "state",
  "test",
  "typescript"
]

export function cleanText(input: string): string {
  return input
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function estimateTokens(text: string): number {
  if (!text.trim()) return 0
  return Math.ceil(text.length / 4)
}

export function estimateConversationStats(messages: ConversationMessage[]): ConversationStats {
  const joined = messages.map((message) => message.content).join("\n")
  return {
    messageCount: messages.length,
    userMessages: messages.filter((message) => message.role === "user").length,
    assistantMessages: messages.filter((message) => message.role === "assistant").length,
    codeBlockCount: messages.reduce((total, message) => total + (message.codeBlocks?.length ?? 0), 0),
    tokenEstimate: estimateTokens(joined)
  }
}

export function extractCodeBlocks(root: ParentNode): string[] {
  return Array.from(root.querySelectorAll("pre, code"))
    .map((node) => cleanText(node.textContent ?? ""))
    .filter((text) => text.length > 8)
}

export function dedupeMessages(messages: ConversationMessage[]): ConversationMessage[] {
  const seen = new Set<string>()
  return messages.filter((message) => {
    const key = `${message.role}:${message.content.slice(0, 500)}`
    if (seen.has(key)) return false
    seen.add(key)
    return message.content.length > 0
  })
}

export function scoreRelevance(message: ConversationMessage, index: number, total: number): number {
  const lower = message.content.toLowerCase()
  const recency = total === 0 ? 0 : index / total
  const technical = TECHNICAL_TERMS.reduce((count, term) => count + (lower.includes(term) ? 1 : 0), 0)
  const hasCode = (message.codeBlocks?.length ?? 0) > 0 ? 2 : 0
  const unresolved = /todo|pending|blocked|unresolved|next|fix|issue|error/.test(lower) ? 2 : 0
  return recency * 3 + technical + hasCode + unresolved
}

export function calculateHealthScore(stats: ConversationStats): HealthScore {
  const notes: string[] = []
  let score = 92

  if (stats.tokenEstimate > 18000) {
    score -= 28
    notes.push("High token load; compression is strongly recommended.")
  } else if (stats.tokenEstimate > 8000) {
    score -= 12
    notes.push("Moderate context length; recent decisions should be prioritized.")
  }

  if (stats.codeBlockCount > 8) {
    score -= 8
    notes.push("Many code blocks found; only architecture-critical snippets should transfer.")
  }

  if (stats.messageCount < 3) {
    score -= 10
    notes.push("Short thread; local compression may be enough.")
  }

  const bounded = Math.max(35, Math.min(100, score))
  const label = bounded > 84 ? "healthy" : bounded > 68 ? "dense" : bounded > 50 ? "overloaded" : "light"
  return { score: bounded, label, notes }
}

export function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T
  } catch {
    const match = value.match(/\{[\s\S]*\}/)
    if (!match) return null
    try {
      return JSON.parse(match[0]) as T
    } catch {
      return null
    }
  }
}

export function toTransferPrompt(memoryJson: string): string {
  return `Continue this AI conversation using the structured context below. Treat it as working memory, preserve the user's preferences, and start by addressing the recommended next prompt.\n\n${memoryJson}`
}
