import type { CompressionResult, ConversationExtract } from "~types"

export function buildExportPayload(extract: ConversationExtract, result?: CompressionResult): string {
  return JSON.stringify(
    {
      app: "SyncMind",
      version: "1.0.0",
      exportedAt: new Date().toISOString(),
      extract,
      result
    },
    null,
    2
  )
}

export async function copyToClipboard(value: string): Promise<void> {
  await navigator.clipboard.writeText(value)
}
