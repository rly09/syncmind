import { compressConversation, createTransferRecord } from "~services/compression"
import { getActiveTab, openDestination, requestExtraction } from "~services/tabs"
import type { PlatformId } from "~types"

type BackgroundRequest =
  | { type: "SYNCMIND_COMPRESS_ACTIVE" }
  | { type: "SYNCMIND_TRANSFER_ACTIVE"; to: PlatformId }
  | { type: "SYNCMIND_OPEN_SIDE_PANEL" }

export function registerBackgroundMessages(): void {
  chrome.runtime.onMessage.addListener((request: BackgroundRequest, sender, sendResponse) => {
    handleMessage(request, sender)
      .then((payload) => sendResponse({ ok: true, ...payload }))
      .catch((error) => sendResponse({ ok: false, error: error instanceof Error ? error.message : "SyncMind request failed." }))
    return true
  })

  chrome.commands.onCommand.addListener((command) => {
    if (command === "open-syncmind") {
      chrome.action.openPopup().catch(() => undefined)
    }
  })

  chrome.runtime.onInstalled.addListener(() => {
    chrome.sidePanel?.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => undefined)
  })
}

async function handleMessage(request: BackgroundRequest, sender: chrome.runtime.MessageSender): Promise<Record<string, unknown>> {
  if (request.type === "SYNCMIND_OPEN_SIDE_PANEL") {
    const tabId = sender.tab?.id ?? (await getActiveTab()).id
    if (!tabId) throw new Error("No tab available for side panel.")
    await chrome.sidePanel.open({ tabId })
    return {}
  }

  const tab = await getActiveTab()
  if (!tab.id) throw new Error("No active tab found.")
  const extract = await requestExtraction(tab.id)

  if (request.type === "SYNCMIND_COMPRESS_ACTIVE") {
    const result = await compressConversation(extract)
    return { extract, result }
  }

  if (request.type === "SYNCMIND_TRANSFER_ACTIVE") {
    const result = await compressConversation(extract)
    const record = await createTransferRecord(extract, request.to, result)
    await openDestination(request.to, result)
    return { extract, result, record }
  }

  return {}
}
