import { KeyRound, Save, ShieldCheck } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "~components/Button"
import { AI_PROVIDERS } from "~providers"
import { DEFAULT_SETTINGS, saveSettings, getSettings } from "~services/storage"
import type { AIProviderId, ProviderSettings } from "~types"
import "~popup/style.css"

const PROVIDER_OPTIONS: AIProviderId[] = ["local", "openai", "groq", "gemini", "openrouter"]

export function Options() {
  const [settings, setSettings] = useState<ProviderSettings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getSettings().then(setSettings).catch(() => undefined)
  }, [])

  async function persist() {
    await saveSettings(settings)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_20%_0%,rgba(88,209,201,0.18),transparent_30%),#07090d] px-6 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-400/20 bg-brand-400/10 px-3 py-1 text-xs text-brand-400">
            <ShieldCheck size={14} /> Local-first settings
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">SyncMind Settings</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/58">
            Choose the compression provider and store API keys in Chrome local storage. The extension never ships keys in source code and content scripts do not read provider credentials.
          </p>
        </header>

        <section className="rounded-lg border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
          <label className="block text-sm font-medium text-white/72">Compression provider</label>
          <select
            className="mt-2 w-full rounded-md border-white/10 bg-ink-900 text-white"
            value={settings.provider}
            onChange={(event) => setSettings((current) => ({ ...current, provider: event.target.value as AIProviderId }))}>
            {PROVIDER_OPTIONS.map((provider) => (
              <option key={provider} value={provider}>
                {provider === "local" ? "Local fallback" : AI_PROVIDERS[provider].label}
              </option>
            ))}
          </select>

          <div className="mt-5 grid gap-4">
            {(["openai", "groq", "gemini", "openrouter"] as const).map((provider) => (
              <div key={provider} className="grid gap-3 rounded-md border border-white/10 bg-black/15 p-4 md:grid-cols-[1fr_1fr]">
                <label className="text-sm">
                  <span className="mb-1 flex items-center gap-2 text-white/72">
                    <KeyRound size={14} /> {AI_PROVIDERS[provider].label} API key
                  </span>
                  <input
                    type="password"
                    className="w-full rounded-md border-white/10 bg-ink-900 text-white"
                    value={settings.apiKeys[provider] ?? ""}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        apiKeys: { ...current.apiKeys, [provider]: event.target.value }
                      }))
                    }
                    placeholder="Stored locally"
                  />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-white/72">Model</span>
                  <input
                    className="w-full rounded-md border-white/10 bg-ink-900 text-white"
                    value={settings.models[provider] ?? AI_PROVIDERS[provider].defaultModel}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        models: { ...current.models, [provider]: event.target.value }
                      }))
                    }
                  />
                </label>
              </div>
            ))}
          </div>

          <label className="mt-5 flex items-center gap-3 text-sm text-white/72">
            <input
              type="checkbox"
              className="rounded border-white/20 bg-ink-900 text-brand-500"
              checked={settings.autoSubmit}
              onChange={(event) => setSettings((current) => ({ ...current, autoSubmit: event.target.checked }))}
            />
            Auto-submit after pasting into destination platforms
          </label>

          <div className="mt-6 flex items-center gap-3">
            <Button variant="primary" onClick={persist} icon={<Save size={16} />}>Save settings</Button>
            {saved ? <span className="text-sm text-brand-400">Saved</span> : null}
          </div>
        </section>
      </div>
    </main>
  )
}
