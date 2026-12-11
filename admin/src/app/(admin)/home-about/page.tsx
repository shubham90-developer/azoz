/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useGetHomeAboutQuery, useUpdateHomeAboutMutation } from '@/store/homeAboutApi'
import type { HomeAbout, HomeAboutPayload, Localized } from '@/store/homeAboutApi'

const MAX_PARAGRAPHS = 6
const MAX_CHIPS = 8
const empty = (): Localized => ({ en: '', ar: '' })

/* ---------- small field components ---------- */

// Two inputs side by side: English (left) and Arabic (right)
const LocalizedField = ({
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
const ImageField = ({ title, savedUrl, file, onFile }: { title: string; savedUrl: string; file: File | null; onFile: (f: File | null) => void }) => {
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

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h6 className="fw-bold text-uppercase text-muted small mt-4 mb-2">{children}</h6>
)

/* ---------- form ---------- */

const toPayload = (d: HomeAbout): HomeAboutPayload => ({
  badge: d.badge,
  title: d.title,
  paragraphs: d.paragraphs,
  chips: d.chips,
  experience: d.experience,
  primaryButton: d.primaryButton,
  secondaryButton: d.secondaryButton,
  images: d.images.map((i) => ({ alt: i.alt })),
})

// Mounted with the saved content; re-created (via key) after each save
const HomeAboutForm = ({ saved }: { saved: HomeAbout }) => {
  const [form, setForm] = useState<HomeAboutPayload>(() => toPayload(saved))
  const [files, setFiles] = useState<(File | null)[]>([null, null])
  const [showErrors, setShowErrors] = useState(false)
  const [updateHomeAbout, { isLoading }] = useUpdateHomeAboutMutation()

  const setFile = (index: number, file: File | null) => setFiles((prev) => prev.map((f, i) => (i === index ? file : f)))

  /* paragraphs */
  const setParagraph = (i: number, v: Localized) => setForm((p) => ({ ...p, paragraphs: p.paragraphs.map((x, idx) => (idx === i ? v : x)) }))
  const addParagraph = () => setForm((p) => (p.paragraphs.length >= MAX_PARAGRAPHS ? p : { ...p, paragraphs: [...p.paragraphs, empty()] }))
  const removeParagraph = (i: number) => setForm((p) => ({ ...p, paragraphs: p.paragraphs.filter((_, idx) => idx !== i) }))

  /* chips */
  const setChip = (i: number, v: Localized) => setForm((p) => ({ ...p, chips: p.chips.map((x, idx) => (idx === i ? v : x)) }))
  const addChip = () => setForm((p) => (p.chips.length >= MAX_CHIPS ? p : { ...p, chips: [...p.chips, empty()] }))
  const removeChip = (i: number) => setForm((p) => ({ ...p, chips: p.chips.filter((_, idx) => idx !== i) }))

  const hasEmpty = (): string | null => {
    const bad = (v: Localized) => !v.en.trim() || !v.ar.trim()
    if (bad(form.badge)) return 'Badge'
    if (bad(form.title)) return 'Title'
    if (form.paragraphs.some(bad)) return 'a paragraph'
    if (form.chips.some(bad)) return 'a tag'
    if (bad(form.experience.value) || bad(form.experience.label)) return 'the experience badge'
    if (bad(form.primaryButton.label) || !form.primaryButton.href.trim()) return 'the first button'
    if (bad(form.secondaryButton.label) || !form.secondaryButton.href.trim()) return 'the second button'
    if (form.images.some((i) => bad(i.alt))) return 'a picture description'
    return null
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setShowErrors(true)

    const missing = hasEmpty()
    if (missing) {
      toast.error(`Please fill in ${missing} (English and Arabic)`)
      return
    }

    try {
      await updateHomeAbout({ data: form, image0: files[0], image1: files[1] }).unwrap()
      toast.success('About section saved')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Could not save')
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="card">
        <div className="card-body">
          <SectionTitle>Heading</SectionTitle>
          <LocalizedField
            label="Badge (small line above the title)"
            value={form.badge}
            onChange={(v) => setForm((p) => ({ ...p, badge: v }))}
            invalid={showErrors}
          />
          <LocalizedField label="Title" value={form.title} onChange={(v) => setForm((p) => ({ ...p, title: v }))} invalid={showErrors} />

          <SectionTitle>
            Paragraphs ({form.paragraphs.length}/{MAX_PARAGRAPHS})
          </SectionTitle>
          {form.paragraphs.map((p, i) => (
            <div key={i} className="border rounded p-2 mb-2">
              <div className="d-flex justify-content-between align-items-center">
                <span className="small fw-semibold">Paragraph {i + 1}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-soft-danger"
                  onClick={() => removeParagraph(i)}
                  disabled={isLoading || form.paragraphs.length <= 1}
                  aria-label={`Remove paragraph ${i + 1}`}>
                  <IconifyIcon icon="solar:trash-bin-trash-broken" />
                </button>
              </div>
              <LocalizedField value={p} onChange={(v) => setParagraph(i, v)} multiline invalid={showErrors} />
            </div>
          ))}
          <button
            type="button"
            className="btn btn-sm btn-soft-primary"
            onClick={addParagraph}
            disabled={isLoading || form.paragraphs.length >= MAX_PARAGRAPHS}>
            <IconifyIcon icon="solar:add-circle-broken" /> Add paragraph
          </button>

          <SectionTitle>
            Tags ({form.chips.length}/{MAX_CHIPS})
          </SectionTitle>
          {form.chips.map((c, i) => (
            <div key={i} className="d-flex align-items-end gap-2 mb-2">
              <div className="flex-grow-1">
                <LocalizedField value={c} onChange={(v) => setChip(i, v)} invalid={showErrors} />
              </div>
              <button
                type="button"
                className="btn btn-sm btn-soft-danger mb-3"
                onClick={() => removeChip(i)}
                disabled={isLoading}
                aria-label={`Remove tag ${i + 1}`}>
                <IconifyIcon icon="solar:trash-bin-trash-broken" />
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-soft-primary" onClick={addChip} disabled={isLoading || form.chips.length >= MAX_CHIPS}>
            <IconifyIcon icon="solar:add-circle-broken" /> Add tag
          </button>

          <SectionTitle>Experience badge (circle on the picture)</SectionTitle>
          <LocalizedField
            label="Value (e.g. 31+)"
            value={form.experience.value}
            onChange={(v) => setForm((p) => ({ ...p, experience: { ...p.experience, value: v } }))}
            invalid={showErrors}
          />
          <LocalizedField
            label="Label"
            value={form.experience.label}
            onChange={(v) => setForm((p) => ({ ...p, experience: { ...p.experience, label: v } }))}
            invalid={showErrors}
          />

          <SectionTitle>Buttons</SectionTitle>
          <LocalizedField
            label="First button text"
            value={form.primaryButton.label}
            onChange={(v) => setForm((p) => ({ ...p, primaryButton: { ...p.primaryButton, label: v } }))}
            invalid={showErrors}
          />
          <div className="mb-3">
            <label htmlFor="about-primary-href" className="small fw-semibold mb-1">
              First button link (same for both languages)
            </label>
            <input
              id="about-primary-href"
              type="text"
              className="form-control form-control-sm"
              value={form.primaryButton.href}
              onChange={(e) => setForm((p) => ({ ...p, primaryButton: { ...p.primaryButton, href: e.target.value } }))}
              disabled={isLoading}
            />
          </div>
          <LocalizedField
            label="Second button text"
            value={form.secondaryButton.label}
            onChange={(v) => setForm((p) => ({ ...p, secondaryButton: { ...p.secondaryButton, label: v } }))}
            invalid={showErrors}
          />
          <div className="mb-3">
            <label htmlFor="about-secondary-href" className="small fw-semibold mb-1">
              Second button link (same for both languages)
            </label>
            <input
              id="about-secondary-href"
              type="text"
              className="form-control form-control-sm"
              value={form.secondaryButton.href}
              onChange={(e) => setForm((p) => ({ ...p, secondaryButton: { ...p.secondaryButton, href: e.target.value } }))}
              disabled={isLoading}
            />
          </div>

          <SectionTitle>Pictures (the first sits higher than the second)</SectionTitle>
          <div className="row g-3">
            {[0, 1].map((i) => (
              <div className="col-md-6" key={i}>
                <ImageField title={`Picture ${i + 1}`} savedUrl={saved.images[i]?.image.url ?? ''} file={files[i]} onFile={(f) => setFile(i, f)} />
                <div className="mt-2">
                  <LocalizedField
                    label="Description (alt text)"
                    value={form.images[i].alt}
                    onChange={(v) => setForm((p) => ({ ...p, images: p.images.map((img, idx) => (idx === i ? { alt: v } : img)) }))}
                    invalid={showErrors}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-top px-3 py-3 d-flex justify-content-end">
          <button
            type="submit"
            className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2"
            style={{ position: 'static', width: 'auto', maxWidth: '100%', whiteSpace: 'normal' }}
            disabled={isLoading}>
            <IconifyIcon icon="solar:diskette-broken" />
            {isLoading ? 'Saving...' : 'Save About section'}
          </button>
        </div>
      </div>
    </form>
  )
}

/* ---------- page ---------- */

const HomeAboutPage = () => {
  const { data, isLoading, isError, refetch } = useGetHomeAboutQuery()

  if (isLoading) return <div className="p-3 text-muted">Loading...</div>

  if (isError || !data) {
    return (
      <div className="p-3">
        <p className="text-danger mb-2">Could not load the About section.</p>
        <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="p-3">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="fw-bold mb-0">Home: About Us section</h5>
          <small className="text-muted">Shown on the home page and the About page. English and Arabic are edited together.</small>
        </div>
      </div>
      {/* key = last save time: the form starts again from the saved content after each save */}
      <HomeAboutForm key={data.updatedAt} saved={data} />
    </div>
  )
}

export default HomeAboutPage
