import type { PlatformDefinition, PlatformId } from "~types"

export const PLATFORMS: PlatformDefinition[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    hostnameMatches: ["chatgpt.com"],
    url: "https://chatgpt.com/",
    inputSelectors: ["#prompt-textarea", "textarea", "[contenteditable='true']"]
  },
  {
    id: "claude",
    name: "Claude",
    hostnameMatches: ["claude.ai"],
    url: "https://claude.ai/new",
    inputSelectors: ["div[contenteditable='true']", "textarea"]
  },
  {
    id: "gemini",
    name: "Gemini",
    hostnameMatches: ["gemini.google.com"],
    url: "https://gemini.google.com/app",
    inputSelectors: ["rich-textarea div[contenteditable='true']", "div[contenteditable='true']", "textarea"]
  },
  {
    id: "perplexity",
    name: "Perplexity",
    hostnameMatches: ["perplexity.ai", "www.perplexity.ai"],
    url: "https://www.perplexity.ai/",
    inputSelectors: ["textarea", "div[contenteditable='true']"]
  }
]

export function detectPlatformFromUrl(url: string): PlatformId {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "")
    return PLATFORMS.find((platform) =>
      platform.hostnameMatches.some((match) => hostname === match.replace(/^www\./, ""))
    )?.id ?? "unknown"
  } catch {
    return "unknown"
  }
}

export function getPlatform(id: PlatformId): PlatformDefinition | undefined {
  return PLATFORMS.find((platform) => platform.id === id)
}

export function platformName(id: PlatformId): string {
  return id === "unknown" ? "Unsupported site" : getPlatform(id)?.name ?? id
}
