import { cleanText } from "~utils/text"

const CLUTTER_PATTERNS = [
  /^new chat$/i,
  /^upgrade$/i,
  /^share$/i,
  /^copy$/i,
  /^regenerate$/i,
  /^retry$/i,
  /^thumbs up$/i,
  /^thumbs down$/i,
  /^you said:$/i
]

export function nodeText(node: Element): string {
  return cleanText(node.textContent ?? "")
}

export function isLikelyClutter(text: string): boolean {
  const cleaned = cleanText(text)
  return cleaned.length < 2 || CLUTTER_PATTERNS.some((pattern) => pattern.test(cleaned))
}

export function firstText(selectors: string[], root: ParentNode = document): string {
  for (const selector of selectors) {
    const found = root.querySelector(selector)
    const text = found ? nodeText(found) : ""
    if (text) return text
  }
  return ""
}

export function queryAll(selectors: string[], root: ParentNode = document): Element[] {
  return selectors.flatMap((selector) => Array.from(root.querySelectorAll(selector)))
}

export async function waitForElement(selectors: string[], timeoutMs = 8000): Promise<Element | null> {
  const existing = queryAll(selectors)[0]
  if (existing) return existing

  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => {
      observer.disconnect()
      resolve(null)
    }, timeoutMs)

    const observer = new MutationObserver(() => {
      const found = queryAll(selectors)[0]
      if (!found) return
      window.clearTimeout(timeout)
      observer.disconnect()
      resolve(found)
    })

    observer.observe(document.documentElement, { childList: true, subtree: true })
  })
}

export function setEditableValue(element: Element, value: string): boolean {
  if (element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement) {
    element.focus()
    element.value = value
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }))
    element.dispatchEvent(new Event("change", { bubbles: true }))
    return true
  }

  const htmlElement = element as HTMLElement
  if (htmlElement.isContentEditable || element.getAttribute("contenteditable") === "true") {
    htmlElement.focus()
    document.execCommand("selectAll", false)
    document.execCommand("insertText", false, value)
    htmlElement.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }))
    return true
  }

  return false
}
