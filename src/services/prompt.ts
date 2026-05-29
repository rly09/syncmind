import type { ConversationExtract, ConversationMessage } from "~types"
import { scoreRelevance } from "~utils/text"

function formatMessage(message: ConversationMessage, index: number): string {
  const code = message.codeBlocks?.length
    ? `\nCODE_BLOCKS:\n${message.codeBlocks.map((block) => `---\n${block.slice(0, 4000)}`).join("\n")}`
    : ""
  return `[${index + 1}] ${message.role.toUpperCase()}\n${message.content.slice(0, 6000)}${code}`
}

export function buildCompressionPrompt(extract: ConversationExtract): string {
  const total = extract.messages.length
  const prioritized = extract.messages
    .map((message, index) => ({ message, index, score: scoreRelevance(message, index, total) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 28)
    .sort((a, b) => a.index - b.index)

  return `You are SyncMind, a context compression engine for transferring AI conversations across assistants.

Create compact structured memory as strict JSON only. Preserve technical detail, code architecture, unresolved issues, recent user instructions, constraints, and decisions. Remove filler, greetings, duplicated answers, UI text, and speculation.

JSON schema:
{
  "title": "",
  "project": "",
  "goal": "",
  "current_problem": "",
  "important_context": [],
  "decisions_made": [],
  "code_context": [],
  "pending_tasks": [],
  "user_preferences": [],
  "recommended_next_prompt": ""
}

Rules:
- Output valid JSON and no markdown.
- Keep arrays concise but information-dense.
- Include code snippets only when needed for continuity; otherwise summarize file names, APIs, and architecture.
- If a field is unknown, use an empty string or empty array.
- The recommended_next_prompt should be ready to paste into the destination AI.

Source:
Platform: ${extract.platform}
Page title: ${extract.title}
URL: ${extract.url}
Extracted at: ${extract.extractedAt}

Conversation messages:
${prioritized.map(({ message, index }) => formatMessage(message, index)).join("\n\n")}`
}
