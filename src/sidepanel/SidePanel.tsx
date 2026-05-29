import { RefreshCw } from "lucide-react"
import { useMemo, useState } from "react"
import { Button } from "~components/Button"
import { MemorySection } from "~components/MemorySection"
import { useActiveConversation } from "~hooks/useActiveConversation"
import type { CompressionResult } from "~types"
import { calculateHealthScore } from "~utils/text"
import "~popup/style.css"

export function SidePanel() {
  const { extract, stats, loading, error, refresh } = useActiveConversation()
  const [result, setResult] = useState<CompressionResult | null>(null)
  const [busy, setBusy] = useState(false)
  const health = useMemo(() => calculateHealthScore(stats), [stats])

  async function generate() {
    setBusy(true)
    try {
      const response = await chrome.runtime.sendMessage({ type: "SYNCMIND_COMPRESS_ACTIVE" })
      if (!response?.ok) throw new Error(response?.error ?? "Compression failed.")
      setResult(response.result)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-ink-950 p-4 text-white">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">SyncMind Memory</h1>
          <p className="text-xs text-white/45">{extract?.title ?? "Active conversation"}</p>
        </div>
        <Button title="Refresh" variant="ghost" onClick={refresh} icon={<RefreshCw size={16} />} />
      </header>

      <section className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-md border border-white/10 bg-white/[0.06] p-3">
          <div className="text-[11px] uppercase tracking-[0.14em] text-white/42">Health</div>
          <div className="mt-1 text-xl font-semibold">{health.score}%</div>
        </div>
        <div className="rounded-md border border-white/10 bg-white/[0.06] p-3">
          <div className="text-[11px] uppercase tracking-[0.14em] text-white/42">Compression</div>
          <div className="mt-1 text-xl font-semibold">{result ? `${Math.round(result.compressionRatio * 100)}%` : "-"}</div>
        </div>
      </section>

      {error ? <p className="mt-4 rounded-md bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}
      {loading ? <p className="mt-4 text-sm text-white/55">Reading active conversation...</p> : null}

      <Button className="mt-4 w-full" variant="primary" disabled={busy || Boolean(error)} onClick={generate}>
        {busy ? "Building memory..." : "Build Structured Memory"}
      </Button>

      {result ? (
        <div className="mt-5 space-y-5 pb-8">
          <section>
            <h2 className="text-xl font-semibold leading-7">{result.memory.title || "Structured memory"}</h2>
            <p className="mt-2 text-sm leading-5 text-white/68">{result.memory.current_problem || result.memory.goal}</p>
          </section>
          <MemorySection title="Important Context" items={result.memory.important_context} />
          <MemorySection title="Decisions Made" items={result.memory.decisions_made} />
          <MemorySection title="Code Context" items={result.memory.code_context} />
          <MemorySection title="Pending Tasks" items={result.memory.pending_tasks} />
          <MemorySection title="User Preferences" items={result.memory.user_preferences} />
        </div>
      ) : (
        <div className="mt-5 space-y-2 text-sm leading-5 text-white/50">
          <p>{stats.messageCount} messages detected.</p>
          {health.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}
    </main>
  )
}
