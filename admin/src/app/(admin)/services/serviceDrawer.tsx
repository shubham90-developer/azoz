'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { useCreateServiceMutation, useUpdateServiceMutation } from '@/store/servicesApi'
import type { IService, LangFiles, Lang, Localized, LocalizedMedia, ServiceFiles, ServiceText, SingleMediaKey } from '@/store/servicesApi'

import { IconSelect, ImageSlot, LANGS, LField, Repeater, emptyL } from './serviceDraft'

/* -------------------------------------------------------------------------- */
/*  Draft types and helpers                                                   */
/* -------------------------------------------------------------------------- */

type PhotoDraft = {
  _id?: string
  alt: Localized
  image: LocalizedMedia // saved images (empty for a new photo)
  files: LangFiles // new files picked
}

type Path = (string | number)[]

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'hero', label: 'Hero' },
  { id: 'overview', label: 'Overview' },
  { id: 'whatIs', label: 'What is' },
  { id: 'systems', label: 'Systems' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'places', label: 'Areas' },
  { id: 'why', label: 'Why us' },
  { id: 'faq', label: 'FAQ' },
  { id: 'seo', label: 'SEO' },
] as const

type TabId = (typeof TABS)[number]['id']

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value))

const getIn = (obj: any, path: Path) => path.reduce((acc, key) => acc?.[key], obj)

const setIn = <T,>(obj: T, path: Path, value: unknown): T => {
  if (!path.length) return value as T
  const [key, ...rest] = path
  const copy: any = Array.isArray(obj) ? [...obj] : { ...(obj as any) }
  copy[key] = setIn(copy[key], rest, value)
  return copy
}

const emptyMedia = (): LocalizedMedia => ({ en: [], ar: [] })

// Defaults for a new service. Label-type fields are pre-filled so they are not forgotten.
const emptyText = (order: number): ServiceText => ({
  slug: '',
  order,
  isActive: true,

  card: { title: emptyL(), tagline: emptyL(), description: emptyL(), icon: 'landmark' },

  hero: {
    eyebrow: { en: 'ALTHARWANEYA INTERIOR SOLUTIONS', ar: 'الثروانية للحلول الداخلية' },
    heading: emptyL(),
    paragraph: emptyL(),
    contactButtonLabel: { en: 'Contact Us', ar: 'اتصل بنا' },
    contactButtonHref: '/contact',
    phone: '',
  },

  overview: { heading: { en: 'Overview', ar: 'نظرة عامة' }, paragraphs: [emptyL()] },
  whatIs: { heading: emptyL(), text: emptyL(), applications: [] },
  systemTypes: [],
  benefits: { heading: emptyL(), items: [] },
  places: { label: emptyL(), heading: emptyL(), places: [] },
  whyChooseUs: { label: { en: 'Why Choose Us', ar: 'لماذا تختارنا' }, heading: emptyL(), items: [] },
  faq: {
    label: { en: 'FAQ', ar: 'الأسئلة الشائعة' },
    heading: { en: 'Frequently asked questions', ar: 'الأسئلة المتكررة' },
    description: emptyL(),
    items: [],
  },
  seo: { metaTitle: emptyL(), metaDescription: emptyL() },

  overviewPhotos: [],
})

const emptySystem = (): ServiceText['systemTypes'][number] => ({
  heading: { en: 'Our Operable Wall Systems', ar: 'أنظمة الجدران المتحركة لدينا' },
  name: emptyL(),
  text: emptyL(),
  featuresLabel: { en: 'Features', ar: 'المميزات' },
  features: [],
})

// Splits a saved service into text (sent as JSON) and photos (text + images)
const textFromService = (s: IService): Omit<ServiceText, 'overviewPhotos'> => {
  const { slug, order, isActive, card, hero, overview, whatIs, systemTypes, benefits, places, whyChooseUs, faq, seo } = clone(s)
  return { slug, order, isActive, card, hero, overview, whatIs, systemTypes, benefits, places, whyChooseUs, faq, seo }
}

const photosFromService = (s: IService): PhotoDraft[] =>
  s.overviewPhotos.map((p) => ({ _id: p._id, alt: { ...p.alt }, image: clone(p.image), files: {} }))

/* -------------------------------------------------------------------------- */
/*  Validation: every English + Arabic value the backend requires             */
/* -------------------------------------------------------------------------- */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const requiredPairs = (t: Omit<ServiceText, 'overviewPhotos'>): [string, Localized][] => {
  const out: [string, Localized][] = [
    ['Card title', t.card.title],
    ['Card tagline', t.card.tagline],
    ['Card description', t.card.description],
    ['Hero eyebrow', t.hero.eyebrow],
    ['Hero heading', t.hero.heading],
    ['Hero paragraph', t.hero.paragraph],
    ['Hero button label', t.hero.contactButtonLabel],
    ['Overview heading', t.overview.heading],
    ['What-is heading', t.whatIs.heading],
    ['What-is text', t.whatIs.text],
    ['Benefits heading', t.benefits.heading],
    ['Areas label', t.places.label],
    ['Areas heading', t.places.heading],
    ['Why-us label', t.whyChooseUs.label],
    ['Why-us heading', t.whyChooseUs.heading],
    ['FAQ label', t.faq.label],
    ['FAQ heading', t.faq.heading],
    ['SEO title', t.seo.metaTitle],
    ['SEO description', t.seo.metaDescription],
  ]

  t.overview.paragraphs.forEach((v, i) => out.push([`Overview paragraph ${i + 1}`, v]))
  t.whatIs.applications.forEach((v, i) => out.push([`Application ${i + 1}`, v]))
  t.systemTypes.forEach((s, i) => {
    out.push(
      [`System ${i + 1} heading`, s.heading],
      [`System ${i + 1} name`, s.name],
      [`System ${i + 1} text`, s.text],
      [`System ${i + 1} features label`, s.featuresLabel],
    )
    s.features.forEach((v, j) => out.push([`System ${i + 1} feature ${j + 1}`, v]))
  })
  t.benefits.items.forEach((b, i) => out.push([`Benefit ${i + 1} title`, b.title], [`Benefit ${i + 1} text`, b.text]))
  t.places.places.forEach((v, i) => out.push([`Area ${i + 1}`, v]))
  t.whyChooseUs.items.forEach((b, i) => out.push([`Why-us item ${i + 1} title`, b.title], [`Why-us item ${i + 1} text`, b.text]))
  t.faq.items.forEach((f, i) => out.push([`FAQ ${i + 1} question`, f.question], [`FAQ ${i + 1} answer`, f.answer]))

  return out
}

const validate = (t: Omit<ServiceText, 'overviewPhotos'>) => {
  if (!SLUG.test(t.slug.trim().toLowerCase())) {
    toast.error('Slug may only contain lowercase letters, numbers and hyphens (e.g. operable-wall-dubai)')
    return false
  }

  if (!t.hero.contactButtonHref.trim()) {
    toast.error('Hero button link is required')
    return false
  }

  if (t.overview.paragraphs.length === 0) {
    toast.error('Add at least one overview paragraph')
    return false
  }

  for (const [label, value] of requiredPairs(t)) {
    for (const { code, name } of LANGS) {
      if (!value[code].trim()) {
        toast.error(`${label} (${name}) is required`)
        return false
      }
    }
  }

  return true
}

/* -------------------------------------------------------------------------- */
/*  Drawer                                                                    */
/* -------------------------------------------------------------------------- */

type Props = {
  service?: IService
  nextOrder?: number // order suggested for a new service
}

const ServiceDrawer = ({ service, nextOrder = 1 }: Props) => {
  const isEdit = Boolean(service)

  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<TabId>('general')

  const [t, setT] = useState<Omit<ServiceText, 'overviewPhotos'>>(() => emptyText(nextOrder))
  const [photos, setPhotos] = useState<PhotoDraft[]>([])
  const [files, setFiles] = useState<NonNullable<ServiceFiles['single']>>({})
  const [removed, setRemoved] = useState<string[]>([]) // publicIds of images to delete

  const [createService, { isLoading: creating }] = useCreateServiceMutation()
  const [updateService, { isLoading: updating }] = useUpdateServiceMutation()

  const busy = creating || updating

  const openDrawer = () => {
    if (service) {
      setT(textFromService(service))
      setPhotos(photosFromService(service))
    } else {
      const { overviewPhotos: _unused, ...rest } = emptyText(nextOrder)
      setT(rest)
      setPhotos([])
    }

    setFiles({})
    setRemoved([])
    setTab('general')
    setOpen(true)
  }

  /* ---- small helpers used by the form ---- */

  const upd = (path: Path, value: unknown) => setT((prev) => setIn(prev, path, value))

  // English + Arabic field bound to a path inside `t`
  const F = (label: string | undefined, path: Path, rows?: number, hint?: string) => (
    <LField key={path.join('.')} label={label} value={getIn(t, path)} onChange={(v) => upd(path, v)} rows={rows} disabled={busy} hint={hint} />
  )

  // list of plain English + Arabic strings
  const TextList = (title: string, path: Path, addLabel: string, max: number, min = 0) => (
    <Repeater
      title={title}
      items={getIn(t, path) as Localized[]}
      onChange={(v) => upd(path, v)}
      make={emptyL}
      addLabel={addLabel}
      max={max}
      min={min}
      disabled={busy}
      compact
      render={(_, i) => F(undefined, [...path, i])}
    />
  )

  const setFile = (key: SingleMediaKey, lang: Lang, file?: File) => setFiles((prev) => ({ ...prev, [key]: { ...prev[key], [lang]: file } }))

  const markRemoved = (publicId: string, on: boolean) => setRemoved((prev) => (on ? [...prev, publicId] : prev.filter((id) => id !== publicId)))

  // English + Arabic image pair for one slot
  const Images = (key: SingleMediaKey, label: string) => (
    <div className="mb-4" key={key}>
      <h6 className="fw-bold mb-2">{label}</h6>

      <div className="row g-3">
        {LANGS.map(({ code, name }) => {
          const current = service?.[key]?.[code]?.[0]

          return (
            <div className="col-6" key={code}>
              <ImageSlot
                label={name}
                current={current}
                removed={Boolean(current && removed.includes(current.publicId))}
                file={files[key]?.[code]}
                disabled={busy}
                onFile={(f) => setFile(key, code, f)}
                onRemove={() => current && markRemoved(current.publicId, true)}
                onRestore={() => current && markRemoved(current.publicId, false)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )

  const setPhoto = (index: number, patch: Partial<PhotoDraft>) => setPhotos((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)))

  /* ---- submit ---- */

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validate(t)) return

    for (let i = 0; i < photos.length; i++) {
      // a photo without an image on the page would look broken
      const p = photos[i]
      const hasImage = (lang: Lang) => p.files[lang] || p.image[lang].some((m) => !removed.includes(m.publicId))
      if (!hasImage('en') && !hasImage('ar')) {
        toast.error(`Overview photo ${i + 1} needs an image`)
        setTab('overview')
        return
      }
    }

    const text: ServiceText = {
      ...t,
      slug: t.slug.trim().toLowerCase(),
      order: Number(t.order) || 0,
      hero: { ...t.hero, contactButtonHref: t.hero.contactButtonHref.trim(), phone: (t.hero.phone ?? '').trim() },
      overviewPhotos: photos.map((p) => ({ _id: p._id, alt: p.alt })),
    }

    // overview photo files are matched by position, so build them from the final order
    const fileArg: ServiceFiles = { single: files, overviewPhotos: photos.map((p) => p.files) }

    try {
      if (service) {
        await updateService({ id: service._id, text, files: fileArg, removePublicIds: removed }).unwrap()
        toast.success('Service updated successfully')
      } else {
        await createService({ text, files: fileArg }).unwrap()
        toast.success('Service created successfully')
      }

      setOpen(false)
      setFiles({})
      setRemoved([])
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  /* ---- tabs ---- */

  const renderTab = () => {
    switch (tab) {
      case 'general':
        return (
          <>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold mb-1">Slug</label>
                <input
                  type="text"
                  className="form-control"
                  value={t.slug}
                  disabled={busy}
                  placeholder="operable-wall-dubai"
                  onChange={(e) => upd(['slug'], e.target.value)}
                />
                <small className="text-muted">Lowercase letters, numbers and hyphens. Must be unique.</small>
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold mb-1">Order</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={t.order}
                  disabled={busy}
                  onChange={(e) => upd(['order'], e.target.value === '' ? 0 : Number(e.target.value))}
                />
                <small className="text-muted">Lowest first.</small>
              </div>

              <div className="col-md-3 d-flex align-items-center">
                <div className="form-check form-switch mt-3">
                  <input
                    id="service-active"
                    type="checkbox"
                    className="form-check-input"
                    checked={t.isActive}
                    disabled={busy}
                    onChange={(e) => upd(['isActive'], e.target.checked)}
                  />
                  <label htmlFor="service-active" className="form-check-label">
                    Visible on website
                  </label>
                </div>
              </div>
            </div>

            <h6 className="fw-bold mb-2">Card (shown on the Services page)</h6>
            {F('Title', ['card', 'title'])}
            {F('Tagline (small text above the title, e.g. the city)', ['card', 'tagline'])}
            {F('Description (shown on hover)', ['card', 'description'], 3)}
            <IconSelect value={t.card.icon} onChange={(v) => upd(['card', 'icon'], v)} disabled={busy} />

            {Images('cardImage', 'Card image')}
          </>
        )

      case 'hero':
        return (
          <>
            {F('Eyebrow (small line above the heading)', ['hero', 'eyebrow'])}
            {F('Heading', ['hero', 'heading'], 2)}
            {F('Paragraph', ['hero', 'paragraph'], 5)}
            {F('Contact button label', ['hero', 'contactButtonLabel'])}

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold mb-1">Contact button link</label>
                <input
                  type="text"
                  className="form-control"
                  value={t.hero.contactButtonHref}
                  disabled={busy}
                  onChange={(e) => upd(['hero', 'contactButtonHref'], e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold mb-1">Phone number</label>
                <input
                  type="text"
                  className="form-control"
                  value={t.hero.phone ?? ''}
                  disabled={busy}
                  placeholder="+971 2 517 5127"
                  onChange={(e) => upd(['hero', 'phone'], e.target.value)}
                />
                <small className="text-muted">Same for both languages. Leave empty to hide the call button.</small>
              </div>
            </div>

            {Images('heroImage', 'Hero image')}
          </>
        )

      case 'overview':
        return (
          <>
            {F('Heading', ['overview', 'heading'])}
            {TextList('Paragraphs', ['overview', 'paragraphs'], 'Add paragraph', 6, 1)}

            <Repeater
              title="Photos"
              items={photos}
              onChange={setPhotos}
              make={(): PhotoDraft => ({ alt: emptyL(), image: emptyMedia(), files: {} })}
              addLabel="Add photo"
              max={4}
              disabled={busy}
              render={(photo, i) => (
                <>
                  <div className="row g-3 mb-2">
                    {LANGS.map(({ code, name }) => {
                      const current = photo.image[code][0]

                      return (
                        <div className="col-6" key={code}>
                          <ImageSlot
                            label={name}
                            current={current}
                            removed={Boolean(current && removed.includes(current.publicId))}
                            file={photo.files[code]}
                            disabled={busy}
                            onFile={(f) => setPhoto(i, { files: { ...photo.files, [code]: f } })}
                            onRemove={() => current && markRemoved(current.publicId, true)}
                            onRestore={() => current && markRemoved(current.publicId, false)}
                          />
                        </div>
                      )
                    })}
                  </div>

                  <LField label="Alt text (optional)" value={photo.alt} onChange={(v) => setPhoto(i, { alt: v })} disabled={busy} />
                </>
              )}
            />
          </>
        )

      case 'whatIs':
        return (
          <>
            {F('Heading', ['whatIs', 'heading'])}
            {F('Text', ['whatIs', 'text'], 5)}
            {TextList('Applications', ['whatIs', 'applications'], 'Add application', 30)}
          </>
        )

      case 'systems':
        return (
          <Repeater
            title="System types"
            items={t.systemTypes}
            onChange={(v) => upd(['systemTypes'], v)}
            make={emptySystem}
            addLabel="Add system type"
            max={4}
            disabled={busy}
            render={(_, i) => (
              <>
                {F('Heading', ['systemTypes', i, 'heading'])}
                {F('Name (bold lead-in, e.g. "The Type 100 Operable Wall System")', ['systemTypes', i, 'name'])}
                {F('Text (continues after the name)', ['systemTypes', i, 'text'], 3)}
                {F('Features label', ['systemTypes', i, 'featuresLabel'])}
                {TextList('Features', ['systemTypes', i, 'features'], 'Add feature', 15)}
              </>
            )}
          />
        )

      case 'benefits':
        return (
          <>
            {F('Heading', ['benefits', 'heading'])}

            <Repeater
              title="Benefits"
              items={t.benefits.items}
              onChange={(v) => upd(['benefits', 'items'], v)}
              make={(): ServiceText['benefits']['items'][number] => ({ icon: 'layout-grid', title: emptyL(), text: emptyL() })}
              addLabel="Add benefit"
              max={8}
              disabled={busy}
              render={(item, i) => (
                <>
                  <IconSelect value={item.icon} onChange={(v) => upd(['benefits', 'items', i, 'icon'], v)} disabled={busy} />
                  {F('Title', ['benefits', 'items', i, 'title'])}
                  {F('Text', ['benefits', 'items', i, 'text'], 2)}
                </>
              )}
            />
          </>
        )

      case 'places':
        return (
          <>
            {F('Label (e.g. "Areas We Serve in Ajman")', ['places', 'label'])}
            {F('Heading', ['places', 'heading'])}
            {TextList('Areas', ['places', 'places'], 'Add area', 40)}
          </>
        )

      case 'why':
        return (
          <>
            {F('Label', ['whyChooseUs', 'label'])}
            {F('Heading', ['whyChooseUs', 'heading'], 2)}

            <Repeater
              title="Reasons"
              items={t.whyChooseUs.items}
              onChange={(v) => upd(['whyChooseUs', 'items'], v)}
              make={(): ServiceText['whyChooseUs']['items'][number] => ({ icon: 'award', title: emptyL(), text: emptyL() })}
              addLabel="Add reason"
              max={9}
              disabled={busy}
              render={(item, i) => (
                <>
                  <IconSelect value={item.icon} onChange={(v) => upd(['whyChooseUs', 'items', i, 'icon'], v)} disabled={busy} />
                  {F('Title', ['whyChooseUs', 'items', i, 'title'])}
                  {F('Text', ['whyChooseUs', 'items', i, 'text'], 3)}
                </>
              )}
            />
          </>
        )

      case 'faq':
        return (
          <>
            {F('Label', ['faq', 'label'])}
            {F('Heading', ['faq', 'heading'])}
            {F('Description (optional)', ['faq', 'description'], 2)}

            <Repeater
              title="Questions"
              items={t.faq.items}
              onChange={(v) => upd(['faq', 'items'], v)}
              make={(): ServiceText['faq']['items'][number] => ({ question: emptyL(), answer: emptyL() })}
              addLabel="Add question"
              max={15}
              disabled={busy}
              render={(_, i) => (
                <>
                  {F('Question', ['faq', 'items', i, 'question'])}
                  {F('Answer', ['faq', 'items', i, 'answer'], 3)}
                </>
              )}
            />
          </>
        )

      case 'seo':
        return (
          <>
            {F('Meta title', ['seo', 'metaTitle'])}
            {F('Meta description', ['seo', 'metaDescription'], 3)}
            {Images('seoImage', 'Social share image (optional)')}
          </>
        )
    }
  }

  return (
    <>
      {isEdit ? (
        <button type="button" className="btn btn-soft-dark" onClick={openDrawer}>
          <IconifyIcon icon="solar:pen-2-broken" />
        </button>
      ) : (
        <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={openDrawer}>
          <IconifyIcon icon="solar:add-circle-broken" />
          Add service
        </button>
      )}

      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
          onClick={() => !busy && setOpen(false)}
        />
      )}

      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg d-flex flex-column"
        style={{
          width: 950,
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
        }}>
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center flex-shrink-0 text-start">
          <h5 className="mb-0 fw-bold">{isEdit ? 'Edit Service' : 'Add Service'}</h5>

          <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>

        {open && (
          <form onSubmit={handleSubmit} className="d-flex flex-column flex-grow-1 overflow-hidden text-start">
            <ul className="nav nav-tabs px-3 pt-2 flex-shrink-0 flex-nowrap overflow-auto">
              {TABS.map(({ id, label }) => (
                <li className="nav-item" key={id}>
                  <button type="button" className={`nav-link text-nowrap ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="p-3 flex-grow-1 overflow-auto">{renderTab()}</div>

            <div className="p-3 border-top bg-light d-grid d-sm-flex justify-content-sm-end gap-2 flex-shrink-0">
              <button type="button" className="btn btn-light" disabled={busy} onClick={() => setOpen(false)}>
                Cancel
              </button>

              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving...' : isEdit ? 'Save changes' : 'Create service'}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  )
}

export default ServiceDrawer
