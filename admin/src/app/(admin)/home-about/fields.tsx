/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import type { Localized } from '@/store/homeAboutApi'

// Two inputs side by side: English (left) and Arabic (right)
export const LocalizedField = ({
  label,
  value,
  onChange,
  multiline,
  invalid,
}: {
  label?: string
  value: Localized
  onChange: (next: Localized) => void
  multiline?: boolean
  invalid?: boolean
}) => (
  <div className="mb-3">
    {label && <div className="small fw-semibold mb-1">{label}</div>}
    <div className="row g-2">
      {(['en', 'ar'] as const).map((code) => {
        const common = {
          value: value[code],
          dir: code === 'ar' ? 'rtl' : 'ltr',
          lang: code,
          className: `form-control form-control-sm ${invalid && !value[code].trim() ? 'is-invalid' : ''}`,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [code]: e.target.value }),
        }
        return (
          <div className="col-6" key={code}>
            <span className="form-label small text-muted mb-1 d-block">{code === 'en' ? 'English' : 'Arabic'}</span>
            {multiline ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
          </div>
        )
      })}
    </div>
  </div>
)

// Picture slot with preview. A newly chosen file replaces the preview of the saved one.
export const ImageField = ({
  title,
  savedUrl,
  file,
  onFile,
}: {
  title: string
  savedUrl: string
  file: File | null
  onFile: (f: File | null) => void
}) => {
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [inputKey, setInputKey] = useState(0)

  useEffect(() => {
    if (!file) {
      setObjectUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setObjectUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const handle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null
    if (picked && !picked.type.startsWith('image/')) {
      toast.error('Only image files can be used here')
      setInputKey((k) => k + 1)
      onFile(null)
      return
    }
    onFile(picked)
  }

  const shown = objectUrl ?? (savedUrl || null)

  return (
    <div className="border rounded p-3">
      <div className="small fw-semibold mb-2">{title}</div>
      {shown ? (
        <img src={shown} alt="" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8 }} />
      ) : (
        <div className="small text-muted mb-2">No picture. The website uses its bundled picture.</div>
      )}
      <input key={inputKey} type="file" accept="image/*" className="form-control form-control-sm mt-2" onChange={handle} />
      <small className="text-muted">{file ? `New picture: ${file.name}` : 'Leave empty to keep the current picture.'}</small>
    </div>
  )
}

export const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h6 className="fw-bold text-uppercase text-muted small mt-4 mb-2">{children}</h6>
)
