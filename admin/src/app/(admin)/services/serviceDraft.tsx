/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { SERVICE_ICONS } from '@/store/servicesApi'
import type { Localized, Media, ServiceIcon } from '@/store/servicesApi'

/* -------------------------------------------------------------------------- */
/*  Shared helpers                                                            */
/* -------------------------------------------------------------------------- */

export const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

export const emptyL = (): Localized => ({ en: '', ar: '' })

// Only http(s) URLs can be previewed in the admin. Local website paths
// (like /img/services/s1.webp from the seed) belong to the website, not the admin.
export const canPreview = (url?: string) => Boolean(url && /^https?:\/\//i.test(url))

const MAX_IMAGE_MB = 10

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

/* -------------------------------------------------------------------------- */
/*  English + Arabic text field                                               */
/* -------------------------------------------------------------------------- */

type LFieldProps = {
  label?: string
  value: Localized
  onChange: (value: Localized) => void
  rows?: number // textarea when set
  disabled?: boolean
  hint?: string
}

export const LField = ({ label, value, onChange, rows, disabled, hint }: LFieldProps) => (
  <div className="mb-3">
    {label && <label className="form-label small fw-semibold mb-1">{label}</label>}

    <div className="row g-2">
      {LANGS.map(({ code, name, dir }) => (
        <div className="col-6" key={code}>
          {rows ? (
            <textarea
              className="form-control"
              rows={rows}
              value={value[code]}
              placeholder={name}
              dir={dir}
              lang={code}
              disabled={disabled}
              onChange={(e) => onChange({ ...value, [code]: e.target.value })}
            />
          ) : (
            <input
              type="text"
              className="form-control"
              value={value[code]}
              placeholder={name}
              dir={dir}
              lang={code}
              disabled={disabled}
              onChange={(e) => onChange({ ...value, [code]: e.target.value })}
            />
          )}
        </div>
      ))}
    </div>

    {hint && <small className="text-muted">{hint}</small>}
  </div>
)

/* -------------------------------------------------------------------------- */
/*  Icon select                                                               */
/* -------------------------------------------------------------------------- */

export const IconSelect = ({
  value,
  onChange,
  disabled,
  label = 'Icon',
}: {
  value: ServiceIcon
  onChange: (value: ServiceIcon) => void
  disabled?: boolean
  label?: string
}) => (
  <div className="mb-3" style={{ maxWidth: 260 }}>
    <label className="form-label small fw-semibold mb-1">{label}</label>

    <select className="form-select" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as ServiceIcon)}>
      {SERVICE_ICONS.map((icon) => (
        <option key={icon} value={icon}>
          {icon}
        </option>
      ))}
    </select>
  </div>
)

/* -------------------------------------------------------------------------- */
/*  Repeater: add / remove / reorder rows                                     */
/* -------------------------------------------------------------------------- */

type RepeaterProps<T> = {
  title: string
  items: T[]
  onChange: (items: T[]) => void
  make: () => T
  render: (item: T, index: number) => React.ReactNode
  addLabel?: string
  max?: number
  min?: number
  disabled?: boolean
  compact?: boolean // single-line rows (plain text lists)
}

export function Repeater<T>({ title, items, onChange, make, render, addLabel = 'Add', max, min = 0, disabled, compact }: RepeaterProps<T>) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return
    const next = [...items]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange(next)
  }

  const atMax = max !== undefined && items.length >= max

  return (
    <div className="mb-4">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="fw-bold mb-0">
          {title} <span className="badge bg-primary-subtle text-primary">{items.length}</span>
          {max !== undefined && <small className="text-muted fw-normal ms-2">max {max}</small>}
        </h6>

        <button type="button" className="btn btn-sm btn-soft-primary" disabled={disabled || atMax} onClick={() => onChange([...items, make()])}>
          + {addLabel}
        </button>
      </div>

      {items.length === 0 && <div className="text-muted small border rounded p-3 text-center">Nothing added yet.</div>}

      {items.map((item, index) => (
        <div className={`border rounded ${compact ? 'p-2' : 'p-3'} mb-2`} key={index}>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="badge bg-dark">#{index + 1}</span>

            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-light"
                disabled={disabled || index === 0}
                onClick={() => move(index, index - 1)}
                title="Move up">
                <IconifyIcon icon="solar:alt-arrow-up-broken" />
              </button>

              <button
                type="button"
                className="btn btn-light"
                disabled={disabled || index === items.length - 1}
                onClick={() => move(index, index + 1)}
                title="Move down">
                <IconifyIcon icon="solar:alt-arrow-down-broken" />
              </button>

              <button
                type="button"
                className="btn btn-soft-danger"
                disabled={disabled || items.length <= min}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                title="Remove">
                <IconifyIcon icon="solar:trash-bin-trash-broken" />
              </button>
            </div>
          </div>

          {render(item, index)}
        </div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Single image slot                                                         */
/* -------------------------------------------------------------------------- */

type ImageSlotProps = {
  label: string
  current?: Media // image saved on the server
  removed?: boolean // marked for removal (not saved yet)
  file?: File // new file picked (not uploaded yet)
  disabled?: boolean
  onFile: (file?: File) => void
  onRemove: () => void
  onRestore: () => void
}

export const ImageSlot = ({ label, current, removed, file, disabled, onFile, onRemove, onRestore }: ImageSlotProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState('')

  // Local preview of the file the admin just picked
  useEffect(() => {
    if (!file) {
      setPreview('')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  const existing = !removed && current?.url ? current : undefined
  const shown = preview || (existing && canPreview(existing.url) ? existing.url : '')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]

    if (!picked) {
      onFile(undefined)
      return
    }

    if (!picked.type.startsWith('image/')) {
      toast.error('Please select an image file')
      e.target.value = ''
      return
    }

    if (picked.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${MAX_IMAGE_MB} MB`)
      e.target.value = ''
      return
    }

    onFile(picked)
  }

  const badge = file ? 'New - not saved yet' : removed ? 'Will be removed' : existing ? 'Current' : ''

  return (
    <div>
      <label className="form-label small fw-semibold mb-1">{label}</label>

      <div className="position-relative w-100 rounded border overflow-hidden bg-light" style={{ aspectRatio: '16 / 9', minHeight: 110 }}>
        {shown ? (
          <img src={shown} alt={label} className="w-100 h-100" style={{ objectFit: 'cover' }} />
        ) : (
          <div className="w-100 h-100 d-flex flex-column align-items-center justify-content-center text-muted text-center p-2">
            <IconifyIcon icon="solar:gallery-add-broken" className="fs-3 mb-1" />
            <span className="small">{existing ? 'Local file (no preview)' : 'No image'}</span>
          </div>
        )}

        {badge && (
          <span
            className={`badge position-absolute top-0 start-0 m-2 ${
              file ? 'bg-warning text-dark' : removed ? 'bg-danger' : 'bg-dark bg-opacity-75 text-white'
            }`}>
            {badge}
          </span>
        )}
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
        <input ref={inputRef} type="file" accept="image/*" className="d-none" disabled={disabled} onChange={handleChange} />

        <button type="button" className="btn btn-soft-primary btn-sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
          {existing || file ? 'Replace' : 'Upload'}
        </button>

        {file && (
          <button type="button" className="btn btn-soft-secondary btn-sm" disabled={disabled} onClick={() => onFile(undefined)}>
            Undo
          </button>
        )}

        {!file && existing?.publicId && (
          <button type="button" className="btn btn-soft-danger btn-sm" disabled={disabled} onClick={onRemove}>
            Remove
          </button>
        )}

        {!file && removed && (
          <button type="button" className="btn btn-soft-secondary btn-sm" disabled={disabled} onClick={onRestore}>
            Keep image
          </button>
        )}
      </div>

      <small className="text-muted d-block mt-1 text-break">
        {file ? `${file.name} (${formatSize(file.size)})` : existing && !existing.publicId ? existing.url : `Up to ${MAX_IMAGE_MB} MB.`}
      </small>
    </div>
  )
}
