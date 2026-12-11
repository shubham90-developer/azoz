'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useUpdateBannerMutation } from '@/store/bannerApi'
import type { Banner, BannerText, BannerStat, BannerFiles, Localized, MediaFieldName } from '@/store/bannerApi'

type Texts = Record<string, Localized>
type Field = { key: string; label: string; multiline?: boolean }
type Section = { title: string; fields: Field[] }
type MediaGroup = {
  key: 'bgImages' | 'bgVideos'
  label: string
  kind: 'image' | 'video'
  fields: Record<'en' | 'ar', MediaFieldName>
}

const MAX_STATS = 6

const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

const emptyLocalized = (): Localized => ({ en: '', ar: '' })
const emptyStat = (): BannerStat => ({ value: emptyLocalized(), label: emptyLocalized() })

const SECTIONS: Section[] = [
  {
    title: 'Heading',
    fields: [
      { key: 'eyebrow', label: 'Eyebrow (small line above title)' },
      { key: 'titleStart', label: 'Title (start)' },
      { key: 'titleHighlight', label: 'Title (highlighted)' },
      { key: 'titleEnd', label: 'Title (end)' },
      { key: 'description', label: 'Description', multiline: true },
    ],
  },
  {
    title: 'Button',
    fields: [
      { key: 'ctaLabel', label: 'Button label' },
      { key: 'ctaHref', label: 'Button link' },
      { key: 'sideNote', label: 'Side note (next to button)', multiline: true },
    ],
  },
  {
    title: 'Vertical strip',
    fields: [{ key: 'verticalText', label: 'Vertical text' }],
  },
]

const MEDIA_GROUPS: MediaGroup[] = [
  { key: 'bgImages', label: 'Background image', kind: 'image', fields: { en: 'bgImagesEn', ar: 'bgImagesAr' } },
  { key: 'bgVideos', label: 'Background video', kind: 'video', fields: { en: 'bgVideosEn', ar: 'bgVideosAr' } },
]

// Banner -> flat map of every localized string, keyed by field name
const flattenTexts = (b: Banner): Texts => ({
  eyebrow: b.eyebrow,
  titleStart: b.titleStart,
  titleHighlight: b.titleHighlight,
  titleEnd: b.titleEnd,
  description: b.description,
  ctaLabel: b.cta.label,
  ctaHref: b.cta.href,
  sideNote: b.sideNote,
  verticalText: b.verticalText,
})

// Deep copy so editing the form never mutates the cached API data
const cloneStats = (stats: BannerStat[]): BannerStat[] => stats.map((s) => ({ value: { ...s.value }, label: { ...s.label } }))

const trimLocalized = (v: Localized): Localized => ({ en: v.en.trim(), ar: v.ar.trim() })
const isEmpty = (v: Localized) => !v.en.trim() || !v.ar.trim()

// Flat map + stats + order -> the BannerText payload the API expects.
const buildPayload = (t: Texts, stats: BannerStat[], order: number): BannerText => ({
  eyebrow: trimLocalized(t.eyebrow),
  titleStart: trimLocalized(t.titleStart),
  titleHighlight: trimLocalized(t.titleHighlight),
  titleEnd: trimLocalized(t.titleEnd),
  description: trimLocalized(t.description),
  cta: {
    label: trimLocalized(t.ctaLabel),
    href: trimLocalized(t.ctaHref),
  },
  sideNote: trimLocalized(t.sideNote),
  stats: stats.map((s) => ({ value: trimLocalized(s.value), label: trimLocalized(s.label) })),
  verticalText: trimLocalized(t.verticalText),
  order,
})

const EditBannerDrawer = ({ item }: { item: Banner }) => {
  const [open, setOpen] = useState(false)
  const [updateBanner, { isLoading }] = useUpdateBannerMutation()

  const [texts, setTexts] = useState<Texts>(() => flattenTexts(item))
  const [stats, setStats] = useState<BannerStat[]>(() => cloneStats(item.stats))
  const [order, setOrder] = useState<number>(item.order ?? 0)
  const [removeIds, setRemoveIds] = useState<string[]>([])
  const [files, setFiles] = useState<BannerFiles>({})
  const [fileKey, setFileKey] = useState(0) // remounts file inputs on open to clear them
  const [showErrors, setShowErrors] = useState(false)

  const allFields = SECTIONS.flatMap((s) => s.fields)

  // Always start from the latest saved values when the drawer opens
  const openDrawer = () => {
    setTexts(flattenTexts(item))
    setStats(cloneStats(item.stats))
    setOrder(item.order ?? 0)
    setRemoveIds([])
    setFiles({})
    setShowErrors(false)
    setFileKey((k) => k + 1)
    setOpen(true)
  }

  const setLocalized = (key: string, code: 'en' | 'ar', value: string) => {
    setTexts((prev) => ({ ...prev, [key]: { ...prev[key], [code]: value } }))
  }

  const setStatField = (index: number, part: 'value' | 'label', code: 'en' | 'ar', value: string) => {
    setStats((prev) => prev.map((s, i) => (i === index ? { ...s, [part]: { ...s[part], [code]: value } } : s)))
  }

  const addStat = () => setStats((prev) => (prev.length >= MAX_STATS ? prev : [...prev, emptyStat()]))
  const removeStat = (index: number) => setStats((prev) => prev.filter((_, i) => i !== index))

  const toggleRemove = (publicId: string) => {
    setRemoveIds((prev) => (prev.includes(publicId) ? prev.filter((id) => id !== publicId) : [...prev, publicId]))
  }

  const handleFiles = (field: MediaFieldName, kind: 'image' | 'video', e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? [])
    const valid = selected.filter((f) => f.type.startsWith(`${kind}/`))

    if (valid.length !== selected.length) {
      toast.error(`Only ${kind} files can be added here`)
    }
    setFiles((prev) => ({ ...prev, [field]: valid }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setShowErrors(true)

    const missing = allFields.find((f) => isEmpty(texts[f.key]))
    if (missing) {
      toast.error(`Please fill in ${missing.label} for both languages`)
      return
    }

    if (stats.length === 0) {
      toast.error('Add at least one stat')
      return
    }

    const badStat = stats.findIndex((s) => isEmpty(s.value) || isEmpty(s.label))
    if (badStat !== -1) {
      toast.error(`Please fill in Stat ${badStat + 1} for both languages`)
      return
    }

    if (!Number.isInteger(order) || order < 0) {
      toast.error('Slide order must be a whole number, 0 or more')
      return
    }

    try {
      await updateBanner({
        id: item._id,
        data: buildPayload(texts, stats, order),
        files,
        removePublicIds: removeIds,
      }).unwrap()

      toast.success('Banner updated successfully')
      setOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // One English + Arabic input pair
  const renderPair = (id: string, value: Localized, onChange: (code: 'en' | 'ar', v: string) => void, multiline = false) => (
    <div className="row g-2">
      {LANGS.map(({ code, name, dir }) => {
        const inputId = `${id}-${code}`
        const invalid = showErrors && !value[code].trim()
        const common = {
          id: inputId,
          value: value[code],
          dir,
          lang: code,
          disabled: isLoading,
          className: `form-control form-control-sm ${invalid ? 'is-invalid' : ''}`,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(code, e.target.value),
        }

        return (
          <div className="col-6" key={code}>
            <label htmlFor={inputId} className="form-label small text-muted mb-1">
              {name}
            </label>
            {multiline ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
          </div>
        )
      })}
    </div>
  )

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit home banner">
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
          <h5 className="mb-0 fw-bold">Edit Home Banner</h5>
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
            {/* LOCALIZED TEXT: English and Arabic side by side */}
            {SECTIONS.map((section) => (
              <div key={section.title} className="mb-4">
                <h6 className="fw-bold text-uppercase text-muted small mb-2">{section.title}</h6>

                {section.fields.map((f) => (
                  <div key={f.key} className="mb-3">
                    <div className="small fw-semibold mb-1">{f.label}</div>
                    {renderPair(`editBanner-${item._id}-${f.key}`, texts[f.key], (code, v) => setLocalized(f.key, code, v), f.multiline)}
                  </div>
                ))}
              </div>
            ))}

            {/* STATS */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="fw-bold text-uppercase text-muted small mb-0">Stats</h6>
                <button type="button" className="btn btn-sm btn-soft-primary" onClick={addStat} disabled={isLoading || stats.length >= MAX_STATS}>
                  + Add stat
                </button>
              </div>

              {stats.length === 0 && <div className="small text-muted mb-2">No stats yet. Add at least one.</div>}

              {stats.map((s, i) => (
                <div key={i} className="border rounded p-2 mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="small fw-semibold">Stat {i + 1}</div>
                    <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeStat(i)} disabled={isLoading}>
                      Remove
                    </button>
                  </div>

                  <div className="small text-muted mb-1">Value (e.g. 1,000+)</div>
                  {renderPair(`editBanner-${item._id}-stat${i}-value`, s.value, (code, v) => setStatField(i, 'value', code, v))}

                  <div className="small text-muted mt-2 mb-1">Label</div>
                  {renderPair(`editBanner-${item._id}-stat${i}-label`, s.label, (code, v) => setStatField(i, 'label', code, v))}
                </div>
              ))}
            </div>

            {/* ORDER */}
            <div className="mb-4 d-flex align-items-center gap-2">
              <label htmlFor={`editBanner-${item._id}-order`} className="small fw-semibold mb-0" style={{ minWidth: 120 }}>
                Slide order
              </label>
              <input
                id={`editBanner-${item._id}-order`}
                type="number"
                min={0}
                step={1}
                className="form-control form-control-sm"
                style={{ width: 100 }}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                disabled={isLoading}
              />
            </div>

            {/* MEDIA: existing files (with remove) and new uploads, per language */}
            <div className="mb-2">
              <h6 className="fw-bold text-uppercase text-muted small mb-2">Media</h6>
              <p className="text-muted small mb-3">
                Tick &quot;Remove&quot; on existing files to delete them. New files are added alongside the ones you keep.
              </p>
            </div>

            {MEDIA_GROUPS.map((group) => (
              <div key={group.key} className="mb-4">
                <div className="fw-semibold small mb-2">{group.label}</div>

                <div className="row g-2">
                  {LANGS.map(({ code, name }) => {
                    const existing = item[group.key][code]
                    const inputId = `editBanner-${item._id}-${group.fields[code]}-${fileKey}`

                    return (
                      <div className="col-6" key={code}>
                        <div className="small text-muted mb-1">{name}</div>

                        {existing.map((m) => (
                          <div key={m.publicId} className="d-flex align-items-center gap-2 mb-2">
                            {group.kind === 'image' ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={m.url} alt="" width={56} height={56} style={{ objectFit: 'cover', borderRadius: 6 }} />
                            ) : (
                              <video src={m.url} width={56} height={56} muted style={{ objectFit: 'cover', borderRadius: 6 }} />
                            )}
                            <div className="form-check mb-0">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`${inputId}-rm-${m.publicId}`}
                                checked={removeIds.includes(m.publicId)}
                                onChange={() => toggleRemove(m.publicId)}
                                disabled={isLoading}
                              />
                              <label className="form-check-label small" htmlFor={`${inputId}-rm-${m.publicId}`}>
                                Remove
                              </label>
                            </div>
                          </div>
                        ))}

                        {existing.length === 0 && <div className="small text-muted mb-2">No files yet</div>}

                        <input
                          key={inputId}
                          id={inputId}
                          type="file"
                          multiple
                          accept={group.kind === 'image' ? 'image/*' : 'video/*'}
                          className="form-control form-control-sm"
                          onChange={(e) => handleFiles(group.fields[code], group.kind, e)}
                          disabled={isLoading}
                        />
                        {(files[group.fields[code]]?.length ?? 0) > 0 && (
                          <small className="text-muted">{files[group.fields[code]]!.length} new file(s) will be added</small>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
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

export default EditBannerDrawer
