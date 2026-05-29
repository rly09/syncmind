import { extractCurrentConversation } from "~content/extractors"
import type { PlatformId } from "~types"
import { setEditableValue, waitForElement } from "~utils/dom"
import { getPlatform } from "~utils/platforms"

export const config = {
  matches: [
    "https://claude.ai/*",
    "https://chatgpt.com/*",
    "https://gemini.google.com/*",
    "https://perplexity.ai/*",
    "https://www.perplexity.ai/*"
  ],
  run_at: "document_idle"
}

type Request =
  | { type: "SYNCMIND_PING" }
  | { type: "SYNCMIND_EXTRACT" }
  | { type: "SYNCMIND_INJECT"; platform: PlatformId; prompt: string; autoSubmit?: boolean }

chrome.runtime.onMessage.addListener((request: Request, _sender, sendResponse) => {
  if (request.type === "SYNCMIND_PING") {
    sendResponse({ ok: true })
    return true
  }

  if (request.type === "SYNCMIND_EXTRACT") {
    try {
      const extract = extractCurrentConversation()
      sendResponse({ ok: extract.messages.length > 0, extract, error: extract.messages.length ? undefined : "No conversation messages found." })
    } catch (error) {
      sendResponse({ ok: false, error: error instanceof Error ? error.message : "Extraction failed." })
    }
    return true
  }

  if (request.type === "SYNCMIND_INJECT") {
    injectPrompt(request.platform, request.prompt, Boolean(request.autoSubmit))
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error instanceof Error ? error.message : "Injection failed." }))
    return true
  }

  return false
})

async function injectPrompt(platform: PlatformId, prompt: string, autoSubmit: boolean): Promise<void> {
  const definition = getPlatform(platform)
  if (!definition) throw new Error("Unsupported destination platform.")

  const target = await waitForElement(definition.inputSelectors, 12000)
  if (!target || !setEditableValue(target, prompt)) {
    throw new Error("Could not find a writable prompt box.")
  }

  if (autoSubmit) {
    const submit = findSubmitButton()
    submit?.click()
  }
}

function findSubmitButton(): HTMLButtonElement | null {
  const candidates = Array.from(document.querySelectorAll<HTMLButtonElement>("button"))
  return (
    candidates.find((button) => {
      const label = `${button.getAttribute("aria-label") ?? ""} ${button.textContent ?? ""}`.toLowerCase()
      return !button.disabled && /send|submit|ask|arrow|prompt/.test(label)
    }) ?? null
  )
}
