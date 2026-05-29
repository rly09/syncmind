import type { ConversationExtract, ConversationMessage, PlatformId } from "~types"
import { extractCodeBlocks, cleanText, dedupeMessages } from "~utils/text"
import { isLikelyClutter, nodeText, queryAll } from "~utils/dom"
import { detectPlatformFromUrl } from "~utils/platforms"

type Extractor = () => ConversationMessage[]

export function extractCurrentConversation(): ConversationExtract {
  const platform = detectPlatformFromUrl(location.href)
  const extractor = getExtractor(platform)
  const messages = dedupeMessages(extractor())

  return {
    platform,
    url: location.href,
    title: document.title,
    messages,
    extractedAt: new Date().toISOString()
  }
}

export function getExtractor(platform: PlatformId): Extractor {
  switch (platform) {
    case "claude":
      return extractClaudeChat
    case "chatgpt":
      return extractChatGPTChat
    case "gemini":
      return extractGeminiChat
    case "perplexity":
      return extractPerplexityChat
    default:
      return extractGenericChat
  }
}

export function extractChatGPTChat(): ConversationMessage[] {
  const nodes = queryAll([
    "[data-message-author-role]",
    "[data-testid^='conversation-turn-']",
    "article"
  ])

  return nodes
    .map((node) => {
      const roleAttr = node.getAttribute("data-message-author-role")
      const role = roleAttr === "user" ? "user" : roleAttr === "assistant" ? "assistant" : inferRole(node)
      const content = contentWithoutCode(node)
      return toMessage(role, content, node)
    })
    .filter(Boolean) as ConversationMessage[]
}

export function extractClaudeChat(): ConversationMessage[] {
  const nodes = queryAll([
    "[data-testid='user-message']",
    "[data-testid='assistant-message']",
    "[data-is-streaming]",
    ".font-user-message",
    ".font-claude-message"
  ])

  return nodes
    .map((node) => {
      const attr = `${node.getAttribute("data-testid") ?? ""} ${node.className}`
      const role = /user/i.test(attr) ? "user" : "assistant"
      return toMessage(role, contentWithoutCode(node), node)
    })
    .filter(Boolean) as ConversationMessage[]
}

export function extractGeminiChat(): ConversationMessage[] {
  const nodes = queryAll([
    "user-query",
    "model-response",
    ".query-text",
    ".response-content",
    "[class*='user-query']",
    "[class*='model-response']"
  ])

  return nodes
    .map((node) => {
      const signature = `${node.tagName} ${node.className}`.toLowerCase()
      const role = signature.includes("user") || signature.includes("query") ? "user" : "assistant"
      return toMessage(role, contentWithoutCode(node), node)
    })
    .filter(Boolean) as ConversationMessage[]
}

export function extractPerplexityChat(): ConversationMessage[] {
  const nodes = queryAll([
    "[data-testid='user-message']",
    "[data-testid='answer']",
    ".prose",
    "[class*='query']",
    "[class*='answer']"
  ])

  return nodes
    .map((node) => {
      const signature = `${node.getAttribute("data-testid") ?? ""} ${node.className}`.toLowerCase()
      const role = signature.includes("user") || signature.includes("query") ? "user" : "assistant"
      return toMessage(role, contentWithoutCode(node), node)
    })
    .filter(Boolean) as ConversationMessage[]
}

function extractGenericChat(): ConversationMessage[] {
  const candidates = queryAll(["main article", "main [role='article']", "main .prose", "article", ".message"])
  return candidates
    .map((node) => toMessage(inferRole(node), contentWithoutCode(node), node))
    .filter(Boolean) as ConversationMessage[]
}

function inferRole(node: Element): "user" | "assistant" {
  const label = [
    node.getAttribute("aria-label"),
    node.getAttribute("data-testid"),
    node.getAttribute("class"),
    node.closest("[data-message-author-role]")?.getAttribute("data-message-author-role")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

  return /user|you|query|human/.test(label) ? "user" : "assistant"
}

function contentWithoutCode(node: Element): string {
  const clone = node.cloneNode(true) as Element
  clone.querySelectorAll("script, style, nav, aside, button, svg").forEach((child) => child.remove())
  const text = nodeText(clone)
  return isLikelyClutter(text) ? "" : text
}

function toMessage(
  role: "user" | "assistant",
  content: string,
  node: Element
): ConversationMessage | null {
  const cleaned = cleanText(content)
  if (!cleaned || isLikelyClutter(cleaned)) return null
  const time = node.querySelector("time")?.getAttribute("datetime") ?? undefined
  const codeBlocks = extractCodeBlocks(node)
  return {
    role,
    content: cleaned,
    ...(time ? { timestamp: time } : {}),
    ...(codeBlocks.length ? { codeBlocks } : {})
  }
}
