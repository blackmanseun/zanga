'use client'

import React, { useRef, useState } from 'react'
import { updateGroupLogo } from '@/partners/groupActions'

const MAX_BYTES = 5 * 1024 * 1024 // 5MB

export default function GroupLogoUploader({
  initialUrl,
  organisationName,
}: {
  initialUrl: string
  organisationName: string
}) {
  const [url, setUrl] = useState(initialUrl)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const initials =
    organisationName
      .split(/\s+/)
      .filter(Boolean)
      .map((s) => s[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('That image is larger than 5MB. Please choose a smaller one.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      const fd = new FormData()
      fd.set('logo', file)
      const result = await updateGroupLogo(fd)
      if (result.ok) setUrl(result.url)
      else setError(result.error)
    } catch {
      setError('Something went wrong uploading your logo. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`${organisationName} logo`} className="h-full w-full object-contain" />
        ) : (
          <span className="font-MonaSans text-xl font-bold text-olive">{initials}</span>
        )}
      </div>
      <div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={saving}
          className="font-Montserrat text-sm font-semibold text-terracotta hover:underline disabled:opacity-60"
        >
          {saving ? 'Uploading…' : url ? 'Change logo' : 'Add a logo'}
        </button>
        <p className="font-Montserrat text-xs text-gray-400">PNG or JPG, up to 5MB.</p>
        {error && <p className="mt-1 font-Montserrat text-xs text-terracotta">{error}</p>}
      </div>
      <input ref={inputRef} type="file" accept="image/*" onChange={onFileChange} className="hidden" />
    </div>
  )
}
