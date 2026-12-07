import React from 'react'

/**
 * Minimal, safe renderer for Payload Lexical rich text (no dangerouslySetInnerHTML).
 * Handles the node types product descriptions use: paragraphs, headings, lists,
 * links, line breaks, and inline text formats (bold/italic/underline/strike/code).
 */

type LexNode = {
  type?: string
  tag?: string
  listType?: string
  text?: string
  format?: number | string
  url?: string
  fields?: { url?: string; newTab?: boolean }
  children?: LexNode[]
}

// Lexical inline format bitmask.
const BOLD = 1
const ITALIC = 2
const STRIKE = 4
const UNDERLINE = 8
const CODE = 16

function renderText(node: LexNode, key: React.Key): React.ReactNode {
  const format = typeof node.format === 'number' ? node.format : 0
  let el: React.ReactNode = node.text ?? ''
  if (format & CODE) el = <code className="rounded bg-gray-100 px-1 py-0.5 text-[0.9em]">{el}</code>
  if (format & BOLD) el = <strong>{el}</strong>
  if (format & ITALIC) el = <em>{el}</em>
  if (format & UNDERLINE) el = <span className="underline">{el}</span>
  if (format & STRIKE) el = <span className="line-through">{el}</span>
  return <React.Fragment key={key}>{el}</React.Fragment>
}

function renderChildren(children?: LexNode[]): React.ReactNode {
  if (!children) return null
  return children.map((child, i) => renderNode(child, i))
}

function renderNode(node: LexNode, key: React.Key): React.ReactNode {
  switch (node.type) {
    case 'text':
      return renderText(node, key)
    case 'linebreak':
      return <br key={key} />
    case 'paragraph':
      return (
        <p key={key} className="mb-4 font-Montserrat leading-relaxed text-gray-600">
          {renderChildren(node.children)}
        </p>
      )
    case 'heading': {
      const tag = (node.tag as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6') || 'h3'
      const cls =
        tag === 'h1' || tag === 'h2'
          ? 'mb-4 mt-8 font-MonaSans text-2xl font-bold text-gray-900'
          : 'mb-3 mt-6 font-MonaSans text-xl font-bold text-gray-900'
      return React.createElement(tag, { key, className: cls }, renderChildren(node.children))
    }
    case 'list': {
      const ordered = node.tag === 'ol' || node.listType === 'number'
      const Tag = ordered ? 'ol' : 'ul'
      return React.createElement(
        Tag,
        {
          key,
          className: `mb-4 ml-5 space-y-1 font-Montserrat text-gray-600 ${ordered ? 'list-decimal' : 'list-disc'}`,
        },
        renderChildren(node.children),
      )
    }
    case 'listitem':
      return (
        <li key={key} className="leading-relaxed">
          {renderChildren(node.children)}
        </li>
      )
    case 'link': {
      const url = node.fields?.url || node.url || '#'
      const newTab = node.fields?.newTab
      return (
        <a
          key={key}
          href={url}
          className="text-terracotta underline hover:no-underline"
          {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {renderChildren(node.children)}
        </a>
      )
    }
    default:
      // Unknown node — render its children so no content is silently dropped.
      return node.children ? <React.Fragment key={key}>{renderChildren(node.children)}</React.Fragment> : null
  }
}

export default function LexicalContent({ value }: { value: unknown }) {
  if (value == null || typeof value !== 'object') return null
  const root = (value as { root?: LexNode }).root
  if (!root?.children) return null
  return <div>{renderChildren(root.children)}</div>
}
