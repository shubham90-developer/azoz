/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useEffect, useMemo, useRef } from 'react'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { canPreview } from '@/app/(admin)/services/serviceDraft'
import type { Media } from '@/store/projectsApi'

const MAX_IMAGE_MB = 10

type Props = {
  label: string
  current: Media[] // images saved on the server
  removed: string[] // publicIds marked for removal (not saved yet)
  files: File[] // new files picked (not uploaded yet)
  max: number
  disabled?: boolean
  onFiles: (files: File[]) => void
  onToggleRemove: (publicId: string, remove: boolean) => void
}

/** Gallery for one language of one tab: keeps saved images, adds new ones. */
const GalleryField = ({ label, current, removed, files, max, disabled, onFiles, onToggleRemove }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null)

  // Local previews for the files the admin just picked
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  const kept = current.filter((m) => !removed.includes(m.publicId))
  const total = kept.length + files.length
  const atMax = total >= max

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!picked.length) return

    const valid = picked.filter((f) => {
      if (!f.type.startsWith('image/')) {
        toast.error(`${f.name} is not an image`)
        return false
      }
      if (f.size > MAX_IMAGE_MB * 1024 * 1024) {
        toast.error(`${f.name} is larger than ${MAX_IMAGE_MB} MB`)
        return false
      }
      return true
    })

    const room = max - total
    if (valid.length > room) toast.warning(`Only ${room} more image(s) fit. The rest were skipped.`)

    onFiles([...files, ...valid.slice(0, Math.max(0, room))])
  }

  const tile = { width: 110, height: 80 }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-1">
        <label className="form-label small fw-semibold mb-0">{label}</label>
        <small className={total === 0 ? 'text-danger' : 'text-muted'}>
          {total} / {max}
        </small>
      </div>

      <div className="d-flex flex-wrap gap-2 border rounded p-2 bg-light" style={{ minHeight: 100 }}>
        {/* saved images */}
        {current.map((m, i) => {
          const isRemoved = removed.includes(m.publicId)
          return (
            <div key={m.publicId || m.url} className="position-relative rounded border overflow-hidden bg-white" style={tile}>
              {canPreview(m.url) ? (
                <img src={m.url} alt="" className="w-100 h-100" style={{ objectFit: 'cover', opacity: isRemoved ? 0.3 : 1 }} />
              ) : (
                <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted small text-center p-1 text-break">
                  {m.url.split('/').pop()}
                </div>
              )}

              <span className="badge bg-dark bg-opacity-75 position-absolute top-0 start-0 m-1">{i + 1}</span>

              {m.publicId ? (
                <button
                  type="button"
                  className={`btn btn-sm position-absolute bottom-0 end-0 m-1 py-0 px-1 ${isRemoved ? 'btn-secondary' : 'btn-danger'}`}
                  disabled={disabled}
                  title={isRemoved ? 'Keep image' : 'Remove image'}
                  onClick={() => onToggleRemove(m.publicId, !isRemoved)}>
                  <IconifyIcon icon={isRemoved ? 'solar:restart-broken' : 'solar:trash-bin-trash-broken'} />
                </button>
              ) : (
                <span className="badge bg-secondary position-absolute bottom-0 end-0 m-1" title="Local website image from the seed">
                  local
                </span>
              )}
            </div>
          )
        })}

        {/* new files */}
        {files.map((f, i) => (
          <div key={`${f.name}-${i}`} className="position-relative rounded border border-warning overflow-hidden" style={tile}>
            <img src={previews[i]} alt={f.name} className="w-100 h-100" style={{ objectFit: 'cover' }} />
            <span className="badge bg-warning text-dark position-absolute top-0 start-0 m-1">New</span>
            <button
              type="button"
              className="btn btn-sm btn-dark position-absolute bottom-0 end-0 m-1 py-0 px-1"
              disabled={disabled}
              title="Don't upload"
              onClick={() => onFiles(files.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        ))}

        {/* add button */}
        {!atMax && (
          <button
            type="button"
            className="btn btn-outline-primary d-flex flex-column align-items-center justify-content-center"
            style={tile}
            disabled={disabled}
            onClick={() => inputRef.current?.click()}>
            <IconifyIcon icon="solar:gallery-add-broken" className="fs-4" />
            <small>Add</small>
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" multiple className="d-none" disabled={disabled} onChange={handlePick} />

      <small className="text-muted d-block mt-1">
        The first image is the large one on the website. New images are added at the end. Up to {MAX_IMAGE_MB} MB each.
      </small>
    </div>
  )
}

export default GalleryField
