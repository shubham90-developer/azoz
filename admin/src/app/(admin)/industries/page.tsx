/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { toast } from 'react-toastify'
import {
  useGetAdminIndustriesContentQuery,
  useCreateIndustryContentMutation,
  useUpdateIndustryContentMutation,
  useDeleteIndustryContentMutation,
  useSeedIndustriesContentMutation,
  type IndustryContent,
  type IndustryContentText,
  type IndustryLang,
  type IndustryLocalized,
} from '@/store/industriesContentApi'
import { useGetAdminServicesQuery } from '@/store/servicesApi'

type Draft = Omit<IndustryContentText, 'order' | 'imageUrl'> & { order: string; imageUrl: string }
type LocalizedKey = 'title' | 'summary' | 'description'
type StatusFilter = 'all' | 'active' | 'inactive'

const LANGS = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
] as const
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const emptyLocalized = (): IndustryLocalized => ({ en: '', ar: '' })
const normalized = (value?: IndustryLocalized): IndustryLocalized => ({
  en: value?.en?.trim() ?? '',
  ar: value?.ar?.trim() ?? '',
})
const makeSlug = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120)
    .replace(/-$/, '')

const newDraft = (order: number): Draft => ({
  slug: '',
  title: emptyLocalized(),
  summary: emptyLocalized(),
  description: emptyLocalized(),
  needs: [],
  serviceIds: [],
  order: String(order),
  isActive: false,
  imageUrl: '',
})
const fromIndustry = (industry: IndustryContent): Draft => ({
  slug: industry.slug,
  title: normalized(industry.title),
  summary: normalized(industry.summary),
  description: normalized(industry.description),
  needs: (industry.needs ?? []).map(normalized),
  serviceIds: [...(industry.serviceIds ?? [])],
  order: String(industry.order),
  isActive: industry.isActive,
  imageUrl: industry.image?.url ?? '',
})
const errorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null) {
    const err = error as { data?: { message?: unknown }; message?: unknown; error?: unknown }
    if (typeof err.data?.message === 'string') return err.data.message
    if (typeof err.message === 'string') return err.message
    if (typeof err.error === 'string') return err.error
  }
  return fallback
}
const validImageUrl = (url: string) => {
  if (!url) return true
  if (/^\/(?![\/\\])/.test(url) && !/[\\<>\s]/.test(url)) return true
  try {
    const value = new URL(url)
    return value.protocol === 'https:' || value.protocol === 'http:'
  } catch {
    return false
  }
}

// The admin and the public website may use separate origins. Do not resolve a
// frontend-local image path against the admin host.
const canPreview = (url?: string) => Boolean(url && /^https?:\/\//i.test(url))

export default function IndustriesAdminPage() {
  const { data: industries = [], isLoading, isFetching, isError, error, refetch } = useGetAdminIndustriesContentQuery()

  const [createIndustry, { isLoading: creating }] = useCreateIndustryContentMutation()
  const [updateIndustry, { isLoading: updating }] = useUpdateIndustryContentMutation()
  const [deleteIndustry, { isLoading: deleting }] = useDeleteIndustryContentMutation()
  const [seedIndustries, { isLoading: seeding }] = useSeedIndustriesContentMutation()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [show, setShow] = useState(false)
  const [editing, setEditing] = useState<IndustryContent | null>(null)
  const [draft, setDraft] = useState<Draft>(() => newDraft(0))
  const [image, setImage] = useState<File>()
  const [localPreview, setLocalPreview] = useState('')
  const [serviceSearch, setServiceSearch] = useState('')
  const [formError, setFormError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const slugManuallyEdited = useRef(false)

  // Reuse the existing services API; do not duplicate services in Industries.
  const {
    data: services = [],
    isFetching: servicesLoading,
    isError: servicesError,
    refetch: refetchServices,
  } = useGetAdminServicesQuery(undefined, { skip: !show })

  const busy = creating || updating || deleting || seeding
  const saving = creating || updating
  const nextOrder = Math.min(100000, industries.reduce((max, item) => Math.max(max, item.order), -1) + 1)
  const activeCount = industries.filter((item) => item.isActive).length
  const term = search.trim().toLowerCase()
  const visibleIndustries = industries.filter((item) => {
    const matchesStatus = status === 'all' || item.isActive === (status === 'active')
    return (
      matchesStatus &&
      [item.title?.en, item.title?.ar, item.summary?.en, item.summary?.ar, item.slug].some((value) => (value ?? '').toLowerCase().includes(term))
    )
  })

  const serviceTerm = serviceSearch.trim().toLowerCase()
  const visibleServices = services.filter((service) =>
    [service.card?.title?.en, service.card?.title?.ar, service.card?.tagline?.en, service.slug].some((value) =>
      (value ?? '').toLowerCase().includes(serviceTerm),
    ),
  )
  const unknownServiceIds = draft.serviceIds.filter((id) => !services.some((service) => service._id === id))

  useEffect(() => {
    if (!image) {
      setLocalPreview('')
      return
    }
    const url = URL.createObjectURL(image)
    setLocalPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  const resetImageFile = () => {
    setImage(undefined)
    if (fileInput.current) fileInput.current.value = ''
  }

  const openForm = (industry?: IndustryContent) => {
    setEditing(industry ?? null)
    setDraft(industry ? fromIndustry(industry) : newDraft(nextOrder))
    slugManuallyEdited.current = Boolean(industry)
    resetImageFile()
    setServiceSearch('')
    setFormError('')
    setShow(true)
  }

  const closeForm = () => {
    if (saving) return
    setShow(false)
    resetImageFile()
    setFormError('')
  }

  const setLocalized = (key: LocalizedKey, lang: IndustryLang, value: string) => {
    setDraft((previous) => {
      const result = { ...previous, [key]: { ...previous[key], [lang]: value } }
      if (key === 'title' && lang === 'en' && !editing && !slugManuallyEdited.current) {
        result.slug = makeSlug(value)
      }
      return result
    })
  }

  const setNeed = (index: number, lang: IndustryLang, value: string) => {
    setDraft((previous) => ({
      ...previous,
      needs: previous.needs.map((need, i) => (i === index ? { ...need, [lang]: value } : need)),
    }))
  }

  const toggleService = (id: string) => {
    setDraft((previous) => ({
      ...previous,
      serviceIds: previous.serviceIds.includes(id)
        ? previous.serviceIds.filter((serviceId) => serviceId !== id)
        : previous.serviceIds.length < 50
          ? [...previous.serviceIds, id]
          : previous.serviceIds,
    }))
  }

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      resetImageFile()
      toast.error('Please select an image file.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      resetImageFile()
      toast.error('Image must be 10 MB or smaller.')
      return
    }
    setImage(file)
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    setFormError('')

    const slug = draft.slug.trim().toLowerCase()
    const title = normalized(draft.title)
    const summary = normalized(draft.summary)
    const description = normalized(draft.description)
    const needs = draft.needs.map(normalized)
    const order = Number(draft.order)
    const imageUrl = draft.imageUrl.trim()
    const serviceIds = Array.from(new Set(draft.serviceIds))

    let validationError = ''
    if (!title.en) validationError = 'English title is required.'
    else if (!summary.en) validationError = 'English summary is required.'
    else if (slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || ['admin', 'seed-defaults'].includes(slug))
      validationError = 'Enter a valid slug (lowercase letters, numbers and hyphens).'
    else if (!draft.order.trim() || !Number.isInteger(order) || order < 0 || order > 100000)
      validationError = 'Display order must be a whole number between 0 and 100000.'
    else if ([title, summary, description, ...needs].some((value) => value.en.length > 20000 || value.ar.length > 20000))
      validationError = 'Text fields must not exceed 20,000 characters.'
    else if (needs.length > 100 || needs.some((need) => !need.en)) validationError = 'Every need must have an English value (maximum 100 needs).'
    else if (serviceIds.length > 50 || serviceIds.some((id) => !/^[a-f0-9]{24}$/i.test(id)))
      validationError = 'Select up to 50 valid service references.'
    else if (!image && (imageUrl.length > 2048 || !validImageUrl(imageUrl)))
      validationError = 'Enter a valid HTTP(S) image URL or a public asset path.'

    if (validationError) {
      setFormError(validationError)
      return
    }

    const data: IndustryContentText = {
      slug,
      title,
      summary,
      description,
      needs,
      serviceIds,
      order,
      isActive: draft.isActive,
    }
    // Only send an image URL if intentionally changed. A new upload takes
    // precedence; otherwise an explicit empty imageUrl removes the old image.
    if (!image && imageUrl !== (editing?.image?.url ?? '')) data.imageUrl = imageUrl

    try {
      if (editing) {
        await updateIndustry({ id: editing._id, data, image }).unwrap()
        toast.success('Industry updated successfully.')
      } else {
        await createIndustry({ data, image }).unwrap()
        toast.success('Industry added successfully.')
      }
      setShow(false)
      resetImageFile()
    } catch (err) {
      const message = errorMessage(err, 'Unable to save industry.')
      setFormError(message)
      toast.error(message)
    }
  }

  const remove = async (item: IndustryContent) => {
    if (busy || !window.confirm(`Delete "${item.title.en || item.slug}"? Its uploaded image will also be removed.`)) return
    try {
      await deleteIndustry(item._id).unwrap()
      toast.success('Industry deleted successfully.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete industry.'))
    }
  }

  const toggleActive = async (item: IndustryContent) => {
    if (busy) return
    try {
      // Partial update: all other business information remains intact.
      await updateIndustry({ id: item._id, data: { isActive: !item.isActive } }).unwrap()
      toast.success(item.isActive ? 'Industry hidden.' : 'Industry published.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to update status.'))
    }
  }

  const importDefaults = async () => {
    if (busy || !window.confirm('Import missing industry records from the original website? Existing records will not be overwritten.')) return
    try {
      const result = await seedIndustries().unwrap()
      toast.success(`${result.inserted} default industry record(s) added.`)
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to import default industries.'))
    }
  }

  return (
    <div className="p-2 p-md-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h4 className="mb-1">Industries</h4>
          <p className="text-muted mb-0">Manage industry information, images and related services.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline-secondary" disabled={busy || isLoading} onClick={importDefaults}>
            {seeding ? 'Importing…' : 'Import defaults'}
          </button>
          <button type="button" className="btn btn-primary" disabled={busy || isLoading} onClick={() => openForm()}>
            + Add industry
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <span className="fw-semibold">{industries.length} industries</span>
            <span className="text-muted small ms-2">· {activeCount} published</span>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <input
              className="form-control"
              style={{ width: 230 }}
              aria-label="Search industries"
              placeholder="Search industries"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 135 }}
              aria-label="Filter by status"
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}>
              <option value="all">All statuses</option>
              <option value="active">Published</option>
              <option value="inactive">Hidden</option>
            </select>
            <button type="button" className="btn btn-outline-secondary" disabled={isFetching || busy} onClick={() => void refetch()}>
              {isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>
        {isError && (
          <div className="alert alert-danger mx-3 mt-3 mb-0" role="alert">
            {errorMessage(error, 'Unable to load industries.')}
            <button className="btn btn-sm btn-outline-danger ms-2" type="button" onClick={() => void refetch()}>
              Retry
            </button>
          </div>
        )}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col" style={{ width: 65 }}>
                  Order
                </th>
                <th scope="col" style={{ width: 82 }}>
                  Image
                </th>
                <th scope="col">Industry</th>
                <th scope="col">Status</th>
                <th scope="col">Services</th>
                <th scope="col" className="text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-5 text-center text-muted">
                    Loading industries…
                  </td>
                </tr>
              )}
              {!isLoading && !isError && visibleIndustries.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-5 text-center text-muted">
                    {industries.length === 0 ? 'No industries yet. Add one or import the original records.' : 'No industries match your filters.'}
                  </td>
                </tr>
              )}
              {visibleIndustries.map((item) => (
                <tr key={item._id}>
                  <td>{item.order}</td>
                  <td>
                    {canPreview(item.image?.url) ? (
                      <img
                        src={item.image.url}
                        width={64}
                        height={48}
                        alt=""
                        loading="lazy"
                        className="rounded border"
                        style={{ objectFit: 'cover' }}
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden'
                        }}
                      />
                    ) : (
                      <div
                        className="rounded border bg-light text-muted small d-flex align-items-center justify-content-center"
                        title={item.image?.url || 'No image'}
                        style={{ width: 64, height: 48 }}>
                        {item.image?.url ? 'Local' : '—'}
                      </div>
                    )}
                  </td>
                  <td style={{ minWidth: 210, maxWidth: 370 }}>
                    <div className="fw-semibold text-break">{item.title.en || item.slug}</div>
                    {item.title.ar && (
                      <div className="small text-muted text-break" lang="ar" dir="rtl">
                        {item.title.ar}
                      </div>
                    )}
                    <div className="small text-muted text-break">{item.summary.en}</div>
                    <div className="small text-muted text-break">/{item.slug}</div>
                  </td>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        type="checkbox"
                        role="switch"
                        className="form-check-input"
                        id={`industry-active-${item._id}`}
                        checked={item.isActive}
                        disabled={busy || isError}
                        onChange={() => void toggleActive(item)}
                      />
                      <label className="form-check-label small" htmlFor={`industry-active-${item._id}`}>
                        {item.isActive ? 'Published' : 'Hidden'}
                      </label>
                    </div>
                  </td>
                  <td>{item.serviceIds?.length ?? 0}</td>
                  <td className="text-end text-nowrap">
                    <button type="button" className="btn btn-sm btn-outline-primary me-2" disabled={busy || isError} onClick={() => openForm(item)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy || isError} onClick={() => void remove(item)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All add/edit drawer fields are rendered here, in this page.tsx. */}
      <Offcanvas
        show={show}
        onHide={closeForm}
        placement="end"
        backdrop="static"
        keyboard={!saving}
        style={{ width: 780, maxWidth: '100vw' }}
        aria-labelledby="industry-editor-title">
        <Offcanvas.Header closeButton={!saving} className="border-bottom">
          <Offcanvas.Title id="industry-editor-title">{editing ? 'Edit industry' : 'Add industry'}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <form id="industry-editor-form" noValidate onSubmit={save}>
            <fieldset disabled={saving}>
              <div className="row g-3 mb-4">
                <div className="col-md-8">
                  <label className="form-label" htmlFor="industry-slug">
                    Slug *
                  </label>
                  <input
                    id="industry-slug"
                    className="form-control"
                    value={draft.slug}
                    maxLength={120}
                    placeholder="corporate-offices"
                    onChange={(event) => {
                      slugManuallyEdited.current = true
                      setDraft((previous) => ({ ...previous, slug: event.target.value }))
                    }}
                  />
                  {editing && <small className="text-muted">Changing the slug changes the public detail URL.</small>}
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="industry-order">
                    Display order *
                  </label>
                  <input
                    id="industry-order"
                    className="form-control"
                    type="number"
                    min={0}
                    max={100000}
                    step={1}
                    value={draft.order}
                    onChange={(event) => setDraft((previous) => ({ ...previous, order: event.target.value }))}
                  />
                </div>
                <div className="col-12">
                  <div className="form-check form-switch">
                    <input
                      id="industry-published"
                      className="form-check-input"
                      role="switch"
                      type="checkbox"
                      checked={draft.isActive}
                      onChange={(event) => setDraft((previous) => ({ ...previous, isActive: event.target.checked }))}
                    />
                    <label className="form-check-label" htmlFor="industry-published">
                      Publish on website
                    </label>
                  </div>
                </div>
              </div>

              <h6 className="fw-bold border-bottom pb-2">Industry information</h6>
              <div className="row g-3 mb-4">
                {LANGS.map(({ code, label, dir }) => (
                  <div key={code} className="col-md-6">
                    <div className="fw-semibold mb-2">
                      {label}
                      {code === 'ar' ? ' (optional)' : ''}
                    </div>
                    {(['title', 'summary', 'description'] as const).map((key) => (
                      <div className="mb-3" key={key}>
                        <label className="form-label text-capitalize" htmlFor={`industry-${key}-${code}`}>
                          {key}
                          {code === 'en' && key !== 'description' ? ' *' : ''}
                        </label>
                        {key === 'title' ? (
                          <input
                            id={`industry-${key}-${code}`}
                            type="text"
                            className="form-control"
                            maxLength={20000}
                            dir={dir}
                            lang={code}
                            value={draft[key][code]}
                            onChange={(event) => setLocalized(key, code, event.target.value)}
                          />
                        ) : (
                          <textarea
                            id={`industry-${key}-${code}`}
                            className="form-control"
                            rows={key === 'summary' ? 3 : 6}
                            maxLength={20000}
                            dir={dir}
                            lang={code}
                            value={draft[key][code]}
                            onChange={(event) => setLocalized(key, code, event.target.value)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                <h6 className="fw-bold mb-0">Industry needs</h6>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={draft.needs.length >= 100}
                  onClick={() => setDraft((previous) => ({ ...previous, needs: [...previous.needs, emptyLocalized()] }))}>
                  + Add need
                </button>
              </div>
              {draft.needs.length === 0 && <p className="small text-muted">No needs added.</p>}
              {draft.needs.map((need, index) => (
                <div className="border rounded p-3 mb-2" key={index}>
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fw-semibold small">Need {index + 1}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setDraft((previous) => ({ ...previous, needs: previous.needs.filter((_, i) => i !== index) }))}>
                      Remove
                    </button>
                  </div>
                  <div className="row g-2">
                    {LANGS.map(({ code, label, dir }) => (
                      <div className="col-md-6" key={code}>
                        <label className="form-label small" htmlFor={`need-${index}-${code}`}>
                          {label}
                          {code === 'en' ? ' *' : ''}
                        </label>
                        <textarea
                          id={`need-${index}-${code}`}
                          rows={2}
                          className="form-control"
                          dir={dir}
                          lang={code}
                          value={need[code]}
                          maxLength={20000}
                          onChange={(event) => setNeed(index, code, event.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <h6 className="fw-bold border-bottom pb-2 mt-4">Related services</h6>
              <p className="small text-muted mb-2">{draft.serviceIds.length} selected · Select services from your existing Services module.</p>
              <input
                className="form-control mb-2"
                aria-label="Search available services"
                placeholder="Search services"
                value={serviceSearch}
                onChange={(event) => setServiceSearch(event.target.value)}
              />
              {servicesLoading && <p className="small text-muted">Loading services…</p>}
              {servicesError && (
                <div className="alert alert-warning py-2 small">
                  Unable to load services. Existing references are preserved.
                  <button type="button" className="btn btn-sm btn-outline-secondary ms-2" onClick={() => void refetchServices()}>
                    Retry
                  </button>
                </div>
              )}
              <div className="border rounded p-3 mb-3" style={{ maxHeight: 235, overflowY: 'auto' }}>
                {!servicesLoading && visibleServices.length === 0 && <span className="small text-muted">No matching services.</span>}
                {visibleServices.map((service) => {
                  const selected = draft.serviceIds.includes(service._id)
                  return (
                    <div className="form-check mb-2" key={service._id}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`service-${service._id}`}
                        checked={selected}
                        disabled={!selected && draft.serviceIds.length >= 50}
                        onChange={() => toggleService(service._id)}
                      />
                      <label className="form-check-label" htmlFor={`service-${service._id}`}>
                        {service.card?.title?.en || service.slug}
                        {service.card?.tagline?.en ? ` · ${service.card.tagline.en}` : ''}
                        {!service.isActive && <span className="text-muted small ms-1">(hidden)</span>}
                      </label>
                    </div>
                  )
                })}
              </div>
              {!servicesLoading && unknownServiceIds.length > 0 && (
                <div className="mb-3">
                  <p className="small text-muted">Unavailable service references (kept unless removed):</p>
                  {unknownServiceIds.map((id) => (
                    <div key={id} className="d-flex justify-content-between align-items-center border rounded p-2 mb-1 gap-2">
                      <span className="small text-break">{id}</span>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => toggleService(id)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <h6 className="fw-bold border-bottom pb-2 mt-4">Industry image</h6>
              {(localPreview || canPreview(draft.imageUrl)) && (
                <img
                  src={localPreview || draft.imageUrl}
                  alt="Industry image preview"
                  className="rounded border mb-3"
                  style={{ width: 240, maxWidth: '100%', height: 145, objectFit: 'cover' }}
                />
              )}
              <label htmlFor="industry-image-url" className="form-label">
                Image URL / public asset path
              </label>
              <input
                id="industry-image-url"
                className="form-control mb-2"
                value={draft.imageUrl}
                maxLength={2048}
                placeholder="https://... or /img/industries/example.webp"
                onChange={(event) => setDraft((previous) => ({ ...previous, imageUrl: event.target.value }))}
              />
              {draft.imageUrl.startsWith('/') && (
                <small className="text-muted d-block mb-2">Local website images may not preview inside the admin panel.</small>
              )}
              <label htmlFor="industry-image-file" className="form-label">
                Upload a new image
              </label>
              <input ref={fileInput} id="industry-image-file" type="file" accept="image/*" className="form-control" onChange={chooseImage} />
              <small className="text-muted">Maximum 10 MB. A new file replaces the existing image on save.</small>
              <div className="d-flex flex-wrap gap-2 mt-2 mb-4">
                {image && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetImageFile}>
                    Cancel new upload
                  </button>
                )}
                {(image || draft.imageUrl) && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      resetImageFile()
                      setDraft((previous) => ({ ...previous, imageUrl: '' }))
                    }}>
                    Remove image
                  </button>
                )}
              </div>
            </fieldset>
            {formError && (
              <div className="alert alert-danger mb-3" role="alert">
                {formError}
              </div>
            )}
            <div className="d-flex justify-content-end gap-2 border-top pt-3">
              <button type="button" className="btn btn-light" disabled={saving} onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Add industry'}
              </button>
            </div>
          </form>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  )
}
