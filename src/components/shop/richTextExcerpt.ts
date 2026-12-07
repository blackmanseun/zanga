/**
 * Extract a short plain-text excerpt from a Payload Lexical rich-text value.
 * Used for shop cards; the detail page renders the full rich text.
 */
type LexicalNode = { text?: unknown; children?: unknown }

function collectText(node: unknown, out: string[], budget: { left: number }) {
  if (budget.left <= 0 || node == null || typeof node !== 'object') return
  const n = node as LexicalNode
  if (typeof n.text === 'string' && n.text) {
    out.push(n.text)
    budget.left -= n.text.length
  }
  if (Array.isArray(n.children)) {
    for (const child of n.children) {
      if (budget.left <= 0) break
      collectText(child, out, budget)
    }
  }
}

export function richTextExcerpt(value: unknown, maxLength = 200): string | null {
  if (value == null || typeof value !== 'object') return null
  const root = (value as { root?: unknown }).root
  if (!root) return null
  const out: string[] = []
  collectText(root, out, { left: maxLength + 40 })
  const text = out.join(' ').replace(/\s+/g, ' ').trim()
  if (!text) return null
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text
}
