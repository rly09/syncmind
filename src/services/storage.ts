import type { ProviderSettings, TransferRecord } from "~types"

const SETTINGS_KEY = "syncmind:settings"
const TRANSFERS_KEY = "syncmind:transfers"

export const DEFAULT_SETTINGS: ProviderSettings = {
  provider: "local",
  apiKeys: {},
  models: {
    openai: "gpt-4o-mini",
    groq: "llama-3.1-70b-versatile",
    gemini: "gemini-1.5-flash",
    openrouter: "openai/gpt-4o-mini"
  },
  autoSubmit: false
}

function storageGet<T>(key: string): Promise<T | undefined> {
  return chrome.storage.local.get(key).then((value) => value[key] as T | undefined)
}

export async function getSettings(): Promise<ProviderSettings> {
  const stored = await storageGet<Partial<ProviderSettings>>(SETTINGS_KEY)
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    apiKeys: { ...DEFAULT_SETTINGS.apiKeys, ...stored?.apiKeys },
    models: { ...DEFAULT_SETTINGS.models, ...stored?.models }
  }
}

export async function saveSettings(settings: ProviderSettings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings })
}

export async function getTransfers(): Promise<TransferRecord[]> {
  return (await storageGet<TransferRecord[]>(TRANSFERS_KEY)) ?? []
}

export async function saveTransfer(record: TransferRecord): Promise<void> {
  const transfers = await getTransfers()
  await chrome.storage.local.set({ [TRANSFERS_KEY]: [record, ...transfers].slice(0, 50) })
}

export async function clearTransfers(): Promise<void> {
  await chrome.storage.local.set({ [TRANSFERS_KEY]: [] })
}
