import { runProvider } from "~providers"
import { buildCompressionPrompt } from "~services/prompt"
import { getSettings, saveTransfer } from "~services/storage"
import type { CompressionResult, ConversationExtract, PlatformId, TransferRecord } from "~types"
import { estimateTokens, toTransferPrompt } from "~utils/text"

export async function compressConversation(extract: ConversationExtract): Promise<CompressionResult> {
  const settings = await getSettings()
  const provider = settings.provider
  const prompt = buildCompressionPrompt(extract)
  const apiKey = provider === "local" ? "" : settings.apiKeys[provider] ?? ""
  const model = provider === "local" ? "local" : settings.models[provider] ?? ""

  if (provider !== "local" && !apiKey) {
    throw new Error(`Missing API key for ${provider}. Add it in SyncMind settings or use local fallback.`)
  }

  const memory = await runProvider(provider, { extract, prompt, apiKey, model })
  const memoryJson = JSON.stringify(memory, null, 2)
  const sourceTokenEstimate = estimateTokens(extract.messages.map((message) => message.content).join("\n"))
  const compressedTokenEstimate = estimateTokens(memoryJson)

  return {
    memory,
    prompt: toTransferPrompt(memoryJson),
    sourceTokenEstimate,
    compressedTokenEstimate,
    compressionRatio: sourceTokenEstimate === 0 ? 0 : Number((compressedTokenEstimate / sourceTokenEstimate).toFixed(2)),
    provider,
    generatedAt: new Date().toISOString()
  }
}

export async function createTransferRecord(
  extract: ConversationExtract,
  to: PlatformId,
  result: CompressionResult
): Promise<TransferRecord> {
  const record: TransferRecord = {
    id: crypto.randomUUID(),
    from: extract.platform,
    to,
    title: result.memory.title || extract.title || "Untitled transfer",
    createdAt: new Date().toISOString(),
    sourceUrl: extract.url,
    result
  }
  await saveTransfer(record)
  return record
}
