'use client'

import React, { useCallback, useRef, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { updatePartnerAvatar } from '@/partners/actions'

const MAX_BYTES = 5 * 1024 * 1024 // 5MB

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', (e) => reject(e))
    image.src = url
  })
}

/** Draw the chosen crop region to a 512×512 JPEG blob. */
async function getCroppedBlob(imageSrc: string, crop: Area): Promise<Blob> {
  const image = await createImage(imageSrc)
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, size, size)
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas is empty'))), 'image/jpeg', 0.9)
  })
}

export default function PartnerAvatarUploader({
  initialUrl,
  fallbackInitial,
}: {
  initialUrl: string
  fallbackInitial: string
}) {
  const [url, setUrl] = useState(initialUrl)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [areaPixels, setAreaPixels] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const onCropComplete = useCallback((_area: Area, areaPixelsValue: Area) => {
    setAreaPixels(areaPixelsValue)
  }, [])

  function pickFile() {
    setError(null)
    inputRef.current?.click()
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Reset so selecting the same file again still fires onChange.
    e.target.value = ''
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
    const reader = new FileReader()
    reader.onload = () => {
      setImageSrc(reader.result as string)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
    }
    reader.readAsDataURL(file)
  }

  function closeModal() {
    setImageSrc(null)
    setAreaPixels(null)
  }

  async function save() {
    if (!imageSrc || !areaPixels) return
    setSaving(true)
    setError(null)
    try {
      const blob = await getCroppedBlob(imageSrc, areaPixels)
      const fd = new FormData()
      fd.set('avatar', new File([blob], 'avatar.jpg', { type: 'image/jpeg' }))
      const result = await updatePartnerAvatar(fd)
      if (result.ok) {
        setUrl(result.url)
        closeModal()
      } else {
        setError(result.error)
      }
    } catch {
      setError('Something went wrong processing your image. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt="Your profile picture"
            className="h-16 w-16 rounded-full object-cover ring-2 ring-white shadow"
          />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-terracotta font-MonaSans text-xl font-bold text-white">
            {fallbackInitial}
          </span>
        )}
        <button
          type="button"
          onClick={pickFile}
          aria-label="Change profile picture"
          title="Change profile picture"
          className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors hover:text-terracotta"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.232 5.232l3.536 3.536M9 11l6.5-6.5a2.121 2.121 0 013 3L12 14l-4 1 1-4z"
            />
          </svg>
        </button>
      </div>

      <div>
        <button
          type="button"
          onClick={pickFile}
          className="font-Montserrat text-sm font-semibold text-terracotta hover:underline"
        >
          {url ? 'Change photo' : 'Add a photo'}
        </button>
        <p className="font-Montserrat text-xs text-gray-400">JPG or PNG, up to 5MB.</p>
        {error && !imageSrc && <p className="mt-1 font-Montserrat text-xs text-terracotta">{error}</p>}
      </div>

      <input ref={inputRef} type="file" accept="image/*" onChange={onFileChange} className="hidden" />

      {/* Cropper modal */}
      {imageSrc && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white">
            <div className="border-b border-gray-100 px-5 py-4">
              <h3 className="font-MonaSans text-lg font-bold text-gray-900">Adjust your photo</h3>
              <p className="font-Montserrat text-xs text-gray-500">Drag to reposition, use the slider to zoom.</p>
            </div>

            <div className="relative h-72 w-full bg-gray-900">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="px-5 py-4">
              <label className="mb-1.5 block font-Montserrat text-xs font-semibold text-gray-600">Zoom</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-terracotta"
              />

              {error && <p className="mt-3 font-Montserrat text-xs text-terracotta">{error}</p>}

              <div className="mt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="font-Montserrat text-sm font-semibold text-gray-500 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="rounded-xl bg-terracotta px-6 py-2.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  {saving ? 'Saving…' : 'Save photo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
