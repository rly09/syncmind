import { Download, FileJson, PanelRightOpen, RefreshCw, Send, Settings } from "lucide-react"
import { useMemo, useState } from "react"
import { Button } from "~components/Button"
import { Stat } from "~components/Stat"
import { buildExportPayload, copyToClipboard } from "~services/export"
import type { CompressionResult, PlatformId } from "~types"
import { useActiveConversation } from "~hooks/useActiveConversation"
import { PLATFORMS, platformName } from "~utils/platforms"
import { calculateHealthScore } from "~utils/text"
import "./style.css"

export function Popup() {
  const { extract, platform, stats, loading, error, refresh } = useActiveConversation()
  const [busy, setBusy] = useState<PlatformId | "copy" | "export" | null>(null)
  const [result, setResult] = useState<CompressionResult | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const health = useMemo(() => calculateHealthScore(stats), [stats])

  async function compress(): Promise<CompressionResult> {
    const response = await chrome.runtime.sendMessage({ type: "SYNCMIND_COMPRESS_ACTIVE" })
    if (!response?.ok) throw new Error(response?.error ?? "Compression failed.")
    setResult(response.result)
    return response.result
  }

  async function transfer(to: PlatformId) {
    setBusy(to)
    setNotice(null)
    try {
      const response = await chrome.runtime.sendMessage({ type: "SYNCMIND_TRANSFER_ACTIVE", to })
      if (!response?.ok) throw new Error(response?.error ?? "Transfer failed.")
      setResult(response.result)
      setNotice(`Context pasted into ${platformName(to)}.`)
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Transfer failed.")
    } finally {
      setBusy(null)
    }
  }

  async function copyContext() {
    setBusy("copy")
    try {
      const compressed = result ?? (await compress())
      await copyToClipboard(compressed.prompt)
      setNotice("Structured context copied.")
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Copy failed.")
    } finally {
      setBusy(null)
    }
  }

  async function exportJson() {
    setBusy("export")
    try {
      if (!extract) throw new Error("Nothing to export yet.")
      const compressed = result ?? (await compress())
      await copyToClipboard(buildExportPayload(extract, compressed))
      setNotice("Export JSON copied.")
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Export failed.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <main className="w-[390px] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(88,209,201,0.18),transparent_34%),#07090d] p-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">SyncMind</h1>
          <p className="text-xs text-white/52">{platformName(platform as PlatformId)}</p>
        </div>
        <div className="flex gap-1">
          <Button title="Refresh extraction" variant="ghost" onClick={refresh} icon={<RefreshCw size={16} />} />
          <Button title="Open settings" variant="ghost" onClick={() => chrome.runtime.openOptionsPage()} icon={<Settings size={16} />} />
        </div>
      </header>

      <section className="mt-4 rounded-lg border border-white/10 bg-white/[0.07] p-3 shadow-glow backdrop-blur">
        {loading ? (
          <div className="animate-pulse text-sm text-white/60">Reading the active thread...</div>
        ) : error ? (
          <div className="space-y-3">
            <p className="text-sm text-red-200">{error}</p>
            <Button onClick={refresh} icon={<RefreshCw size={16} />}>Retry extraction</Button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Messages" value={stats.messageCount} />
            <Stat label="Tokens" value={stats.tokenEstimate.toLocaleString()} />
            <Stat label="Health" value={`${health.score}%`} />
          </div>
        )}
      </section>

      <section className="mt-4 grid gap-2">
        {PLATFORMS.filter((item) => item.id !== platform).map((item) => (
          <Button
            key={item.id}
            disabled={loading || Boolean(error) || busy !== null}
            variant={item.id === "chatgpt" ? "primary" : "secondary"}
            onClick={() => transfer(item.id)}
            icon={<Send size={16} />}>
            {busy === item.id ? "Compressing..." : `Continue in ${item.name}`}
          </Button>
        ))}
      </section>

      <section className="mt-3 grid grid-cols-3 gap-2">
        <Button disabled={busy !== null || !extract} onClick={copyContext} icon={<FileJson size={15} />}>Copy</Button>
        <Button disabled={busy !== null || !extract} onClick={exportJson} icon={<Download size={15} />}>Export</Button>
        <Button onClick={() => chrome.runtime.sendMessage({ type: "SYNCMIND_OPEN_SIDE_PANEL" })} icon={<PanelRightOpen size={15} />}>Panel</Button>
      </section>

      {notice ? <p className="mt-3 rounded-md bg-white/[0.06] p-2 text-xs text-white/68">{notice}</p> : null}
      <p className="mt-3 text-[11px] leading-4 text-white/38">API keys are stored in chrome.storage.local. Destination pages receive only the generated transfer prompt.</p>
    </main>
  )
}
