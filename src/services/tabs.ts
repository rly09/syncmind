import { getSettings } from "~services/storage"
import { ensureSyncMindContentScript } from "~services/contentScript"
import type { CompressionResult, ConversationExtract, PlatformId } from "~types"
import { getPlatform } from "~utils/platforms"

export interface ContentExtractResponse {
  ok: boolean
  extract?: ConversationExtract
  error?: string
}

export interface ContentInjectResponse {
  ok: boolean
  error?: string
}

export async function getActiveTab(): Promise<chrome.tabs.Tab> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) throw new Error("No active tab found.")
  return tab
}

export async function requestExtraction(tabId: number): Promise<ConversationExtract> {
  await ensureSyncMindContentScript(tabId)
  const response = (await chrome.tabs.sendMessage(tabId, { type: "SYNCMIND_EXTRACT" })) as ContentExtractResponse
  if (!response?.ok || !response.extract) throw new Error(response?.error ?? "Could not extract this conversation.")
  return response.extract
}

export async function injectContext(tabId: number, platform: PlatformId, result: CompressionResult): Promise<void> {
  const settings = await getSettings()
  const response = (await chrome.tabs.sendMessage(tabId, {
    type: "SYNCMIND_INJECT",
    platform,
    prompt: result.prompt,
    autoSubmit: settings.autoSubmit
  })) as ContentInjectResponse
  if (!response?.ok) throw new Error(response?.error ?? "Could not paste context into the destination.")
}

export async function openDestination(platform: PlatformId, result: CompressionResult): Promise<chrome.tabs.Tab> {
  const destination = getPlatform(platform)
  if (!destination) throw new Error("Unsupported destination platform.")

  const tab = await chrome.tabs.create({ url: destination.url, active: true })
  if (!tab.id) throw new Error("Destination tab was not created.")

  await waitForTabComplete(tab.id)
  await ensureSyncMindContentScript(tab.id)
  await injectContext(tab.id, platform, result)
  return tab
}

async function waitForTabComplete(tabId: number): Promise<void> {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const tab = await chrome.tabs.get(tabId)
    if (tab.status === "complete") return
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
}
