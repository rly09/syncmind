# SyncMind Guide

SyncMind is a Chrome extension that helps you move an AI conversation from one platform to another without manually rewriting all the context. It extracts the current conversation, compresses it into structured memory, and lets you continue the work in another AI assistant.

## How It Works

1. **Detects the current AI platform**

   SyncMind checks the active tab URL and identifies whether you are using:

   - ChatGPT
   - Claude
   - Gemini
   - Perplexity

2. **Extracts the conversation**

   A content script reads the visible conversation from the page. It separates user and assistant messages, keeps them in chronological order, extracts code blocks, and ignores common UI clutter such as buttons, navigation text, and repeated controls.

3. **Compresses the context**

   SyncMind turns the full conversation into structured memory instead of a plain summary. The generated memory includes:

   - conversation title
   - project name
   - current goal
   - active problem
   - important context
   - decisions already made
   - code or architecture notes
   - pending tasks
   - user preferences
   - recommended next prompt

4. **Transfers the context**

   When you choose a destination platform, SyncMind opens it in a new tab and pastes the compressed context into the prompt box. You can also copy the context or export it as JSON.

## How I Made This Extension

SyncMind was built as a Chrome Extension Manifest V3 project using Plasmo, React, TypeScript, and TailwindCSS.

The extension was developed in a modular way so each major responsibility lives in its own folder:

```text
src/
  background/   Handles extension-level messages and transfer orchestration
  content/      Extracts conversations from AI platform webpages
  popup/        Main extension popup UI
  sidepanel/    Detailed structured memory panel
  options/      Settings and onboarding page
  services/     Compression, storage, export, and tab utilities
  providers/    AI provider integrations
  utils/        Shared helpers for DOM, text, platforms, and styling
  hooks/        React hooks
  types/        Shared TypeScript types
```

### 1. Project Setup

The project was started as a Plasmo extension and configured with:

- React for UI
- TypeScript for type safety
- TailwindCSS for styling
- Chrome Extension Manifest V3
- ESLint and TypeScript checks

The extension manifest includes only the permissions needed:

- `activeTab`
- `storage`
- `scripting`
- `tabs`
- `sidePanel`

### 2. Platform Detection

A platform utility was created to detect the current website from the active tab URL.

Supported platforms are:

- ChatGPT
- Claude
- Gemini
- Perplexity

Each platform has its own URL rules, destination URL, and prompt input selectors.

### 3. Conversation Extraction

Platform-specific extractor functions were created:

- `extractChatGPTChat()`
- `extractClaudeChat()`
- `extractGeminiChat()`
- `extractPerplexityChat()`

These functions read the webpage DOM and return structured messages:

```ts
{
  role: "user" | "assistant",
  content: string,
  timestamp?: string,
  codeBlocks?: string[]
}
```

The extraction layer also removes common clutter such as buttons, scripts, navigation text, and duplicate messages.

### 4. Smart Compression Engine

A compression service was created to turn long conversations into structured memory.

Instead of generating a normal summary, SyncMind produces JSON like this:

```json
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
```

The compression logic prioritizes:

- recent messages
- technical keywords
- code blocks
- unresolved issues
- user preferences
- implementation decisions

### 5. AI Provider Abstraction

The AI layer was designed so providers can be switched easily.

Implemented providers:

- OpenAI
- Groq
- Gemini
- OpenRouter
- Local fallback

Each provider follows the same interface, so the rest of the extension does not need to know which AI service is being used.

### 6. Transfer Flow

The transfer flow works like this:

1. The popup asks the active tab to extract the conversation.
2. The background script compresses the conversation.
3. SyncMind opens the selected destination platform in a new tab.
4. The content script finds the prompt input box.
5. The compressed context is pasted into the destination prompt.

To make this reliable, the extension also checks whether the content script is already available in the tab. If it is missing, SyncMind injects it before extraction or transfer.

### 7. UI Development

The UI was built with a modern dark theme and minimal layout.

Main UI surfaces:

- Popup for quick transfer actions
- Options page for API keys and provider settings
- Side panel for inspecting structured memory

Reusable components were created for buttons, stats, and memory sections.

### 8. Storage

Chrome local storage is used for:

- provider settings
- API keys
- saved transfer history
- model preferences
- auto-submit preference

API keys are not hard-coded in the source code.

### 9. Testing And Verification

The project was checked with:

```bash
npm run typecheck
npm run lint
npm run build
```

The final Chrome extension build is generated at:

```text
build/chrome-mv3-prod
```

That folder can be loaded into Chrome from `chrome://extensions` using **Load unpacked**.

## How To Use SyncMind

1. Open a supported AI platform:

   - `https://chatgpt.com`
   - `https://claude.ai`
   - `https://gemini.google.com`
   - `https://www.perplexity.ai`

2. Open or continue a conversation.

3. Click the SyncMind extension icon in Chrome.

4. Review the popup:

   - detected platform
   - message count
   - estimated token count
   - conversation health score

5. Choose an action:

   - **Continue in ChatGPT**
   - **Continue in Claude**
   - **Continue in Gemini**
   - **Continue in Perplexity**
   - **Copy Structured Context**
   - **Export JSON**
   - **Open Side Panel**

6. If you transfer to another platform, SyncMind opens the destination page and pastes the generated context.

## Provider Settings

SyncMind supports multiple compression providers:

- Local fallback
- OpenAI
- Groq
- Gemini
- OpenRouter

For quick testing, use **Local fallback**. It does not require an API key.

For stronger AI compression, open the SyncMind settings page and add an API key for your preferred provider. API keys are stored locally in `chrome.storage.local`.

## Side Panel

The side panel gives a more detailed view of the extracted memory. It shows:

- current project
- important context
- decisions made
- code context
- pending tasks
- user preferences
- compression ratio
- conversation health score

This is useful when you want to inspect the generated memory before transferring it.

## Plus Points

- **Saves time**

  You do not need to manually rewrite long conversation history when switching AI tools.

- **Preserves project continuity**

  SyncMind keeps important decisions, unresolved issues, recent instructions, and technical context.

- **Developer-friendly**

  It extracts code blocks separately and prioritizes architecture, bugs, APIs, files, and implementation details.

- **Works across major AI platforms**

  It supports ChatGPT, Claude, Gemini, and Perplexity.

- **Structured memory instead of basic summaries**

  The output is organized JSON, making it easier for the next AI assistant to understand what matters.

- **Local-first option**

  You can test and use basic compression without any API key.

- **Provider flexibility**

  You can switch between OpenAI, Groq, Gemini, and OpenRouter without changing the extension code.

- **Security-conscious design**

  API keys are not hard-coded. They are stored locally, and destination pages only receive the generated transfer prompt.

- **Useful export options**

  You can copy the structured context or export the full conversation data as JSON.

## Best Use Cases

- Moving a coding conversation from ChatGPT to Claude
- Continuing research from Perplexity in Gemini
- Keeping project context when one AI platform reaches context limits
- Preserving technical decisions across multiple AI assistants
- Sharing a compressed conversation state with another tool or teammate

## Troubleshooting

If clicking the extension icon shows an extraction error:

1. Refresh the AI platform tab.
2. Reload the extension from `chrome://extensions`.
3. Make sure you are on a supported website.
4. Open an actual conversation, not a blank new chat page.
5. Try **Retry extraction** in the popup.

If transfer does not paste into the destination platform, wait for the page to fully load and try the transfer again.
