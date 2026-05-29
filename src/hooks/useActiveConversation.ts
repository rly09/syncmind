import { useCallback, useEffect, useMemo, useState } from "react"
import { ensureSyncMindContentScript } from "~services/contentScript"
import type { ConversationExtract } from "~types"
import { estimateConversationStats } from "~utils/text"
import { detectPlatformFromUrl } from "~utils/platforms"

export function useActiveConversation() {
  const [extract, setExtract] = useState<ConversationExtract | null>(null)
  const [platform, setPlatform] = useState("unknown")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      setPlatform(detectPlatformFromUrl(tab?.url ?? ""))
      if (!tab?.id) throw new Error("No active tab found.")
      await ensureSyncMindContentScript(tab.id)
      const response = await chrome.tabs.sendMessage(tab.id, { type: "SYNCMIND_EXTRACT" })
      if (!response?.ok) throw new Error(response?.error ?? "Extraction failed.")
      setExtract(response.extract)
    } catch (caught) {
      setExtract(null)
      setError(caught instanceof Error ? caught.message : "Could not inspect the current page.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh().catch(() => undefined)
  }, [refresh])

  const stats = useMemo(() => estimateConversationStats(extract?.messages ?? []), [extract])
  return { extract, platform, stats, loading, error, refresh }
}
