'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useUpdateTrustedClientsMutation } from '@/store/trustedClientsApi'
import type { TrustedClients, TrustedClientsText, Localized } from '@/store/trustedClientsApi'

type LocalizedKey = 'trustedLabel' | 'count' | 'countLabel' | 'linkLabel'
type Texts = Record<LocalizedKey, Localized>

const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

const FIELDS: { key: LocalizedKey; label: string }[] = [
  { key: 'trustedLabel', label: 'Heading (e.g. Trusted by)' },
  { key: 'count', label: 'Highlighted number (e.g. 500+)' },
  { key: 'countLabel', label: 'After the number (e.g. clients)' },
  { key: 'linkLabel', label: 'Link text (e.g. Our Clients)' },
]

const toTexts = (d: TrustedClients): Texts => ({
  trustedLabel: { ...d.trustedLabel },
  count: { ...d.count },
  countLabel: { ...d.countLabel },
  linkLabel: { ...d.linkLabel },
})

const isEmpty = (v: Localized) => !v.en.trim() || !v.ar.trim()
const trimLocalized = (v: Localized): Localized => ({ en: v.en.trim(), ar: v.ar.trim() })

const EditTrustedClientsDrawer = ({ item }: { item: TrustedClients }) => {
  const [open, setOpen] = useState(false)
  const [updateTrustedClients, { isLoading }] = useUpdateTrustedClientsMutation()

  const [texts, setTexts] = useState<Texts>(() => toTexts(item))
  const [linkHref, setLinkHref] = useState(item.linkHref)
  const [removeIds, setRemoveIds] = useState<string[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [fileKey, setFileKey] = useState(0) // remounts the file input on open to clear it
  const [showErrors, setShowErrors] = useState(false)

  // Always start from the latest saved values when the drawer opens
  const openDrawer = () => {
    setTexts(toTexts(item))
    setLinkHref(item.linkHref)
    setRemoveIds([])
    setFiles([])
    setShowErrors(false)
    setFileKey((k) => k + 1)
    setOpen(true)
  }

  const setLocalized = (key: LocalizedKey, code: 'en' | 'ar', value: string) => {
    setTexts((prev) => ({ ...prev, [key]: { ...prev[key], [code]: value } }))
  }

  const toggleRemove = (publicId: string) => {
    setRemoveIds((prev) => (prev.includes(publicId) ? prev.filter((id) => id !== publicId) : [...prev, publicId]))
  }

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? [])
    const valid = selected.filter((f) => f.type.startsWith('image/'))

    if (valid.length !== selected.length) toast.error('Only image files can be added here')
    setFiles(valid)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setShowErrors(true)

    const missing = FIELDS.find((f) => isEmpty(texts[f.key]))
    if (missing) {
      toast.error(`Please fill in ${missing.label} for both languages`)
      return
    }

    if (!linkHref.trim()) {
      toast.error('Please fill in the link')
      return
    }

    const data: TrustedClientsText = {
      trustedLabel: trimLocalized(texts.trustedLabel),
      count: trimLocalized(texts.count),
      countLabel: trimLocalized(texts.countLabel),
      linkLabel: trimLocalized(texts.linkLabel),
      linkHref: linkHref.trim(),
    }

    try {
      await updateTrustedClients({ data, files, removePublicIds: removeIds }).unwrap()
      toast.success('Updated successfully')
      setOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit trusted clients">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* DRAWER */}
      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg"
        style={{
          width: '560px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Edit Trusted Clients</h5>
          <button
            type="button"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={() => setOpen(false)}
            aria-label="Close drawer">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="p-3">
            {/* LOCALIZED TEXT */}
            {FIELDS.map((f) => (
              <div key={f.key} className="mb-3">
                <div className="small fw-semibold mb-1">{f.label}</div>
                <div className="row g-2">
                  {LANGS.map(({ code, name, dir }) => {
                    const id = `trustedClients-${f.key}-${code}`
                    const invalid = showErrors && !texts[f.key][code].trim()

                    return (
                      <div className="col-6" key={code}>
                        <label htmlFor={id} className="form-label small text-muted mb-1">
                          {name}
                        </label>
                        <input
                          id={id}
                          type="text"
                          dir={dir}
                          lang={code}
                          value={texts[f.key][code]}
                          onChange={(e) => setLocalized(f.key, code, e.target.value)}
                          disabled={isLoading}
                          className={`form-control form-control-sm ${invalid ? 'is-invalid' : ''}`}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}

            {/* LINK */}
            <div className="mb-4">
              <label htmlFor="trustedClients-linkHref" className="small fw-semibold mb-1">
                Link (same for both languages)
              </label>
              <input
                id="trustedClients-linkHref"
                type="text"
                dir="ltr"
                value={linkHref}
                onChange={(e) => setLinkHref(e.target.value)}
                disabled={isLoading}
                placeholder="/clients"
                className={`form-control form-control-sm ${showErrors && !linkHref.trim() ? 'is-invalid' : ''}`}
              />
            </div>

            {/* LOGOS */}
            <h6 className="fw-bold text-uppercase text-muted small mb-2">Logos</h6>
            <p className="text-muted small mb-3">
              Tick &quot;Remove&quot; on existing logos to delete them. New logos are added alongside the ones you keep.
            </p>

            {item.logos.length === 0 && <div className="small text-muted mb-2">No logos yet</div>}

            <div className="row g-2 mb-3">
              {item.logos.map((logo) => {
                const checkId = `trustedClients-rm-${logo.publicId}`
                return (
                  <div className="col-4" key={logo.publicId}>
                    <div
                      className="border rounded d-flex align-items-center justify-content-center bg-white mb-1"
                      style={{ height: 64, padding: 4, opacity: removeIds.includes(logo.publicId) ? 0.4 : 1 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logo.url} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                    <div className="form-check mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={checkId}
                        checked={removeIds.includes(logo.publicId)}
                        onChange={() => toggleRemove(logo.publicId)}
                        disabled={isLoading}
                      />
                      <label className="form-check-label small" htmlFor={checkId}>
                        Remove
                      </label>
                    </div>
                  </div>
                )
              })}
            </div>

            <input
              key={fileKey}
              type="file"
              multiple
              accept="image/*"
              className="form-control form-control-sm"
              onChange={handleFiles}
              disabled={isLoading}
            />
            {files.length > 0 && <small className="text-muted">{files.length} new logo(s) will be added</small>}
          </div>

          {/* FOOTER */}
          <div className="p-3 border-top d-flex gap-2">
            <button type="button" className="btn btn-light w-100" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isLoading}>
              <IconifyIcon icon="solar:diskette-broken" />
              {isLoading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default EditTrustedClientsDrawer
