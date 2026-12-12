'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useGetSiteSettingsQuery, useUpdateSiteSettingsMutation, type SiteSettings } from '@/store/settingsApi'
type Lang = 'en' | 'ar'
const langs = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const
const localizedFields = [
  'companyName',
  'tagline',
  'address',
  'officeHours',
  'footerDescription',
  'copyright',
  'footerQuickLinksTitle',
  'footerServicesTitle',
  'footerContactTitle',
  'headerFollowTitle',
  'whatsappCta',
  'footerHeading',
  'quoteLabel',
  'catalogueLabel',
  'menuEyebrow',
  'menuTitle',
  'menuText',
  'menuCta',
  'viewAllText',
] as const
const simpleFields = ['phone', 'alternatePhone', 'email', 'whatsapp', 'googleMapsUrl', 'quoteUrl', 'catalogueUrl'] as const
const socialFields = ['instagram', 'facebook', 'youtube', 'linkedin', 'x', 'pinterest'] as const
const mediaFields = ['logo', 'footerLogo', 'favicon'] as const
const mediaLabels: Record<(typeof mediaFields)[number], string> = {
  logo: 'Logo (top menu)',
  footerLogo: 'Arabic logo (optional)',
  favicon: 'favicon',
}
const listFields = [
  ['navLinks', 'Top menu links (the /services link opens the dropdown)'],
  ['serviceCards', 'Services dropdown cards'],
  ['quickLinks', 'Footer quick links'],
  ['serviceLinks', 'Footer service links'],
  ['bottomLinks', 'Footer bottom links'],
] as const

// Add, edit and remove rows of a link list or the dropdown cards
function ListEditor({ title, rows, card, onChange }: { title: string; rows: any[]; card: boolean; onChange: (rows: any[]) => void }) {
  const empty = () => ({ label: { en: '', ar: '' }, href: '', ...(card ? { tag: { en: '', ar: '' }, image: '' } : {}) })
  const set = (i: number, key: string, value: unknown) => onChange(rows.map((r, n) => (n === i ? { ...r, [key]: value } : r)))
  const input = (value: string, placeholder: string, change: (v: string) => void, dir = 'ltr') => (
    <div className="col-md-6">
      <input className="form-control form-control-sm" dir={dir} placeholder={placeholder} value={value} onChange={(e) => change(e.target.value)} />
    </div>
  )
  const pair = (i: number, key: 'label' | 'tag', name: string) => (
    <>
      {input(rows[i][key].en, `${name} (English)`, (v) => set(i, key, { ...rows[i][key], en: v }))}
      {input(rows[i][key].ar, `${name} (Arabic)`, (v) => set(i, key, { ...rows[i][key], ar: v }), 'rtl')}
    </>
  )
  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="mb-3">{title}</h5>
        {rows.map((row, i) => (
          <div className="border rounded p-2 mb-2" key={i}>
            <div className="row g-2">
              {pair(i, 'label', 'Label')}
              {card && pair(i, 'tag', 'Tag')}
              {input(row.href, 'Link (/page or https://...)', (v) => set(i, 'href', v))}
              {card && input(row.image, 'Image (/img/... or https://...)', (v) => set(i, 'image', v))}
            </div>
            <button type="button" className="btn btn-sm btn-soft-danger mt-2" onClick={() => onChange(rows.filter((_, n) => n !== i))}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-soft-primary" onClick={() => onChange([...rows, empty()])}>
          Add
        </button>
      </div>
    </div>
  )
}

export default function SiteSettingsPage() {
  const { data, isLoading, isError, refetch } = useGetSiteSettingsQuery()
  const [update, { isLoading: saving }] = useUpdateSiteSettingsMutation()
  const [draft, setDraft] = useState<SiteSettings | null>(null)
  const [files, setFiles] = useState<Partial<Record<(typeof mediaFields)[number], File>>>({})
  useEffect(() => {
    if (data) {
      setDraft(structuredClone(data))
      setFiles({})
    }
  }, [data])
  const setText = (key: (typeof localizedFields)[number], lang: Lang, value: string) =>
    setDraft((p) => (p ? { ...p, [key]: { ...p[key], [lang]: value } } : p))
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft) return
    try {
      await update({ data: draft, files }).unwrap()
      toast.success('Settings updated successfully')
      setFiles({})
    } catch (err: any) {
      toast.error(err?.data?.message || 'Unable to save settings')
    }
  }
  if (isLoading) return <div className="p-4">Loading settings...</div>
  if (isError)
    return (
      <div className="p-4">
        Could not load settings.{' '}
        <button className="btn btn-primary" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    )
  if (!draft) return null
  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Website Settings</h4>
        <button type="submit" form="site-settings-form" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
      <form id="site-settings-form" onSubmit={save}>
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="mb-3">Brand Images</h5>
            <div className="row g-3">
              {mediaFields.map((key) => (
                <div className="col-md-4" key={key}>
                  <label className="form-label fw-semibold">{mediaLabels[key]}</label>
                  {draft[key]?.url && (
                    <div className="mb-2">
                      <img src={draft[key].url} alt={mediaLabels[key]} style={{ maxWidth: 180, maxHeight: 100, objectFit: 'contain' }} />
                    </div>
                  )}
                  <input
                    className="form-control"
                    type="file"
                    accept="image/*"
                    disabled={saving}
                    onChange={(e) => setFiles((p) => ({ ...p, [key]: e.target.files?.[0] }))}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="mb-3">Contact Details & Links</h5>
            <div className="row g-3">
              {simpleFields.map((key) => (
                <div className="col-md-6" key={key}>
                  <label className="form-label fw-semibold">{key}</label>
                  <input
                    className="form-control"
                    value={draft[key]}
                    disabled={saving}
                    onChange={(e) => setDraft((p) => (p ? { ...p, [key]: e.target.value } : p))}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="mb-3">Map</h5>
            <label className="form-label fw-semibold" htmlFor="mapEmbedUrl">
              mapEmbedUrl
            </label>
            <textarea
              id="mapEmbedUrl"
              className="form-control"
              rows={3}
              placeholder="Paste the Google Maps embed URL (or the whole iframe code)"
              value={draft.mapEmbedUrl ?? ''}
              disabled={saving}
              onChange={(e) => setDraft((p) => (p ? { ...p, mapEmbedUrl: e.target.value } : p))}
            />
            <div className="form-text">
              In Google Maps open your office, choose Share &gt; Embed a map and paste the code here. Leave empty to use the address.
            </div>
          </div>
        </div>
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="mb-3">Social Media</h5>
            <div className="row g-3">
              {socialFields.map((key) => (
                <div className="col-md-6" key={key}>
                  <label className="form-label fw-semibold">{key}</label>
                  <input
                    className="form-control"
                    type="url"
                    placeholder="https://..."
                    value={draft.socials[key] ?? ''}
                    disabled={saving}
                    onChange={(e) => setDraft((p) => (p ? { ...p, socials: { ...p.socials, [key]: e.target.value } } : p))}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="mb-3">Bilingual Header & Footer Content</h5>
            {localizedFields.map((key) => (
              <div className="mb-4" key={key}>
                <label className="form-label fw-semibold">{key}</label>
                <div className="row g-3">
                  {langs.map((lang) => (
                    <div className="col-md-6" key={lang.code}>
                      <label className="form-label small">{lang.name}</label>
                      <input
                        className="form-control"
                        dir={lang.dir}
                        lang={lang.code}
                        value={(draft[key]?.[lang.code] ?? '').replace(/<[^>]*>/g, '')}
                        disabled={saving}
                        onChange={(e) => setText(key, lang.code, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        {listFields.map(([key, title]) => (
          <ListEditor
            key={key}
            title={title}
            card={key === 'serviceCards'}
            rows={draft[key] ?? []}
            onChange={(rows) => setDraft((p) => (p ? { ...p, [key]: rows } : p))}
          />
        ))}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}
