export async function ensureSyncMindContentScript(tabId: number): Promise<void> {
  const script = chrome.runtime.getManifest().content_scripts?.[0]?.js?.[0]
  if (!script) {
    throw new Error("SyncMind content script is not registered in the manifest.")
  }

  try {
    await chrome.tabs.sendMessage(tabId, { type: "SYNCMIND_PING" })
    return
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [script]
    })
    await new Promise((resolve) => setTimeout(resolve, 150))
  }
}
