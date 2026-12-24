/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useEffect, useRef, type ChangeEvent, type FormEvent } from 'react'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { toast } from 'react-toastify'
import {
  useGetAdminCareersContentQuery,
  useCreateCareerContentMutation,
  useUpdateCareerContentMutation,
  useDeleteCareerContentMutation,
  useSeedCareersContentMutation,
  type CareerContent,
  type CareerContentText,
  type CareerLocalized,
} from '@/store/careersContentApi'

type Localized = CareerLocalized
type Lang = 'en' | 'ar'
type StatusFilter = 'all' | 'active' | 'inactive'
const LABEL = 'Careers'
const SINGULAR = 'Job opening'
const LANGS = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
] as const

const TEXT_FIELDS = [
  { key: 'title', label: 'Job title', required: true, rows: 1 },
  { key: 'employmentType', label: 'Employment type', required: true, rows: 1 },
  { key: 'location', label: 'Location', required: true, rows: 1 },
  { key: 'summary', label: 'Summary', required: true, rows: 4 },
  { key: 'salary', label: 'Salary', required: false, rows: 1 },
] as const
type TextKey = (typeof TEXT_FIELDS)[number]['key']
const NUMBER_FIELDS = [
  { key: 'order', label: 'Display order', min: 0, max: 100000, step: 1 },
  { key: 'vacancies', label: 'Vacancies', min: 0, max: 10000, step: 1 },
] as const
type NumberKey = (typeof NUMBER_FIELDS)[number]['key']
const LIST_FIELDS = [
  { key: 'overview', label: 'Role overview' },
  { key: 'experience', label: 'Experience' },
  { key: 'requirements', label: 'Requirements' },
  { key: 'qualifications', label: 'Qualifications' },
  { key: 'responsibilities', label: 'Responsibilities' },
] as const
type ListKey = (typeof LIST_FIELDS)[number]['key']
type Draft = Omit<CareerContentText, NumberKey | 'imageUrl'> & {
  [K in NumberKey]: string
} & { imageUrl: string }

const blank = (): Localized => ({ en: '', ar: '' })
const trim = (v?: Localized): Localized => ({ en: v?.en?.trim() ?? '', ar: v?.ar?.trim() ?? '' })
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
  title: blank(),
  employmentType: blank(),
  location: blank(),
  summary: blank(),
  salary: blank(),
  vacancies: '0',
  overview: [],
  experience: [],
  requirements: [],
  qualifications: [],
  responsibilities: [],
  postedAt: '',
  order: String(order),
  isActive: false,
  imageUrl: '',
})
const fromRecord = (item: CareerContent): Draft => ({
  slug: item.slug,
  title: trim(item.title),
  employmentType: trim(item.employmentType),
  location: trim(item.location),
  summary: trim(item.summary),
  salary: trim(item.salary),
  vacancies: String(item.vacancies),
  overview: (item.overview ?? []).map(trim),
  experience: (item.experience ?? []).map(trim),
  requirements: (item.requirements ?? []).map(trim),
  qualifications: (item.qualifications ?? []).map(trim),
  responsibilities: (item.responsibilities ?? []).map(trim),
  postedAt: item.postedAt ?? '',
  order: String(item.order),
  isActive: Boolean(item.isActive),
  imageUrl: item.image?.url ?? '',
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
const canPreview = (url?: string) => Boolean(url && /^https?:\/\//i.test(url))
const validImageUrl = (url: string): boolean => {
  if (!url) return true
  if (/^\/(?![\/\\])/.test(url) && !/[\\<>\s]/.test(url)) return true
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    return false
  }
}
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const validDate = (value: string) => {
  if (!value) return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export default function CareerAdminPage() {
  const { data: items = [], isLoading, isFetching, isError, error, refetch } = useGetAdminCareersContentQuery()
  const [createItem, { isLoading: creating }] = useCreateCareerContentMutation()
  const [updateItem, { isLoading: updating }] = useUpdateCareerContentMutation()
  const [deleteItem, { isLoading: deleting }] = useDeleteCareerContentMutation()
  const [seedItems, { isLoading: seeding }] = useSeedCareersContentMutation()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CareerContent | null>(null)
  const [draft, setDraft] = useState<Draft>(() => newDraft(0))
  const [formError, setFormError] = useState('')
  const [manualSlug, setManualSlug] = useState(false)
  const [image, setImage] = useState<File>()
  const [preview, setPreview] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const saving = creating || updating
  const busy = saving || deleting || seeding
  const nextOrder = Math.min(100000, items.reduce((max, item) => Math.max(max, item.order), -1) + 1)
  const activeCount = items.filter((item) => item.isActive).length
  const term = search.trim().toLowerCase()
  const visible = items.filter(
    (item) =>
      (filter === 'all' || item.isActive === (filter === 'active')) &&
      [item.slug, ...TEXT_FIELDS.flatMap(({ key }) => [item[key]?.en, item[key]?.ar])].some((value) => (value ?? '').toLowerCase().includes(term)),
  )

  useEffect(() => {
    if (!image) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  const clearFile = () => {
    setImage(undefined)
    if (fileInput.current) fileInput.current.value = ''
  }

  const openForm = (item?: CareerContent) => {
    setEditing(item ?? null)
    setDraft(item ? fromRecord(item) : newDraft(nextOrder))
    setManualSlug(Boolean(item))
    setFormError('')
    clearFile()
    setOpen(true)
  }
  const closeForm = () => {
    if (saving) return
    setOpen(false)
    setFormError('')
    clearFile()
  }

  const setText = (key: TextKey, lang: Lang, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [key]: { ...prev[key], [lang]: value },
      ...(key === 'title' && lang === 'en' && !editing && !manualSlug ? { slug: makeSlug(value) } : {}),
    }))
  }
  const addListItem = (key: ListKey) => {
    setDraft((prev) => ({ ...prev, [key]: [...prev[key], blank()] }))
  }
  const setListItem = (key: ListKey, index: number, lang: Lang, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: prev[key].map((item, i) => (i === index ? { ...item, [lang]: value } : item)) }))
  }
  const removeListItem = (key: ListKey, index: number) => {
    setDraft((prev) => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) }))
  }
  const moveListItem = (key: ListKey, index: number, delta: number) => {
    setDraft((prev) => {
      const items = [...prev[key]]
      const to = index + delta
      if (to < 0 || to >= items.length) return prev
      ;[items[index], items[to]] = [items[to], items[index]]
      return { ...prev, [key]: items }
    })
  }
  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) {
      clearFile()
      toast.error('Choose an image of 10 MB or smaller.')
      return
    }
    setImage(file)
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    setFormError('')
    const slug = draft.slug.trim().toLowerCase()
    const data: CareerContentText = {
      slug,
      title: trim(draft.title),
      employmentType: trim(draft.employmentType),
      location: trim(draft.location),
      summary: trim(draft.summary),
      salary: trim(draft.salary),
      vacancies: Number(draft.vacancies),
      overview: draft.overview.map(trim),
      experience: draft.experience.map(trim),
      requirements: draft.requirements.map(trim),
      qualifications: draft.qualifications.map(trim),
      responsibilities: draft.responsibilities.map(trim),
      postedAt: draft.postedAt.trim(),
      order: Number(draft.order),
      isActive: draft.isActive,
    }

    let invalid = ''
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120 || ['admin', 'seed-defaults'].includes(slug)) {
      invalid = 'Enter a valid slug using lowercase letters, numbers and hyphens.'
    }
    for (const field of TEXT_FIELDS) {
      if (invalid) break
      if (field.required && !data[field.key].en) invalid = field.label + ' (English) is required.'
      else if (data[field.key].en.length > 20000 || data[field.key].ar.length > 20000) invalid = field.label + ' is too long.'
    }
    for (const field of NUMBER_FIELDS) {
      if (invalid) break
      const value = Number(draft[field.key])
      if (
        !draft[field.key].trim() ||
        !Number.isFinite(value) ||
        value < field.min ||
        value > field.max ||
        (field.step === 1 && !Number.isInteger(value))
      ) {
        invalid = field.label + ' must be between ' + field.min + ' and ' + field.max + (field.step === 1 ? ' (whole number).' : '.')
      }
    }
    for (const { key, label } of LIST_FIELDS) {
      if (invalid) break
      if (data[key].length > 100 || data[key].some((item) => !item.en || item.en.length > 20000 || item.ar.length > 20000)) {
        invalid = label + ': every item needs English content (maximum 100 items).'
      }
    }
    if (!invalid && !validDate(data.postedAt)) invalid = 'Select a valid posting date.'
    if (!invalid && !image && (draft.imageUrl.trim().length > 2048 || !validImageUrl(draft.imageUrl.trim())))
      invalid = 'Enter a valid image URL or public asset path.'
    if (invalid) {
      setFormError(invalid)
      return
    }
    // An unchanged URL is omitted; an empty URL explicitly removes the old image.
    if (!image && draft.imageUrl.trim() !== (editing?.image?.url ?? '')) data.imageUrl = draft.imageUrl.trim()
    try {
      if (editing) {
        await updateItem({ id: editing._id, data, image }).unwrap()
        toast.success(SINGULAR + ' updated successfully.')
      } else {
        await createItem({ data, image }).unwrap()
        toast.success(SINGULAR + ' added successfully.')
      }
      setOpen(false)
      clearFile()
    } catch (err) {
      const message = errorMessage(err, 'Unable to save ' + SINGULAR.toLowerCase() + '.')
      setFormError(message)
      toast.error(message)
    }
  }

  const remove = async (item: CareerContent) => {
    if (busy || !window.confirm('Delete "' + (item.title.en || item.slug) + '"? Its uploaded image will also be removed.')) return
    try {
      await deleteItem(item._id).unwrap()
      toast.success(SINGULAR + ' deleted.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete record.'))
    }
  }
  const toggleActive = async (item: CareerContent) => {
    if (busy) return
    try {
      // A status-only PATCH preserves all other saved fields.
      await updateItem({ id: item._id, data: { isActive: !item.isActive } }).unwrap()
      toast.success(item.isActive ? 'Record hidden.' : 'Record published.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to update status.'))
    }
  }
  const importDefaults = async () => {
    if (busy || !window.confirm('Import missing records from the original frontend? Existing edits will not be overwritten.')) return
    try {
      const result = await seedItems().unwrap()
      toast.success(String(result.inserted) + ' default record(s) added.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to import defaults.'))
    }
  }

  return (
    <div className="p-2 p-md-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h4 className="mb-1">{LABEL}</h4>
          <p className="text-muted mb-0">Manage job vacancies, descriptions, requirements and responsibilities.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline-secondary" disabled={busy || isLoading || isError} onClick={() => void importDefaults()}>
            {seeding ? 'Importing…' : 'Import defaults'}
          </button>
          <button type="button" className="btn btn-primary" disabled={busy || isLoading || isError} onClick={() => openForm()}>
            + Add {SINGULAR.toLowerCase()}
          </button>
        </div>
      </div>
      <div className="card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <span className="fw-semibold">{items.length} records</span>
            <span className="small text-muted ms-2">· {activeCount} published</span>
          </div>
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <input
              className="form-control"
              style={{ width: 230, maxWidth: '100%' }}
              placeholder="Search records"
              aria-label="Search records"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 135 }}
              aria-label="Filter by status"
              value={filter}
              onChange={(e) => setFilter(e.target.value as StatusFilter)}>
              <option value="all">All statuses</option>
              <option value="active">Published</option>
              <option value="inactive">Hidden</option>
            </select>
            <button className="btn btn-outline-secondary" type="button" disabled={isFetching || busy} onClick={() => void refetch()}>
              {isFetching ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>
        {isError && (
          <div className="alert alert-danger mx-3 mt-3 mb-0" role="alert">
            {errorMessage(error, 'Unable to load records.')}
            <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={() => void refetch()}>
              Retry
            </button>
          </div>
        )}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Image</th>
                <th scope="col">Job title</th>
                <th scope="col">Job details</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-5">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && !isError && visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-5">
                    {items.length ? 'No records match your filters.' : 'No records yet. Add one or import the original records.'}
                  </td>
                </tr>
              )}
              {visible.map((item) => (
                <tr key={item._id}>
                  <td>{item.order}</td>
                  <td>
                    {canPreview(item.image?.url) ? (
                      <img
                        key={item.image.url}
                        src={item.image.url}
                        alt=""
                        width={64}
                        height={48}
                        loading="lazy"
                        className="rounded border"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        className="rounded border bg-light text-muted small d-flex align-items-center justify-content-center"
                        style={{ width: 64, height: 48 }}
                        title={item.image?.url || 'No image'}>
                        {item.image?.url ? 'Local' : '—'}
                      </div>
                    )}
                  </td>
                  <td style={{ minWidth: 175, maxWidth: 320 }}>
                    <div className="fw-semibold text-break">{item.title.en || item.slug}</div>
                    {item.title.ar && (
                      <div className="small text-muted text-break" dir="rtl" lang="ar">
                        {item.title.ar}
                      </div>
                    )}
                    <div className="small text-muted text-break">/{item.slug}</div>
                  </td>
                  <td style={{ minWidth: 140, maxWidth: 340 }} className="text-break">
                    <div>
                      {item.employmentType.en} · {item.location.en}
                    </div>
                    <small className="text-muted">
                      {item.vacancies} vacancies{item.postedAt ? ' · ' + item.postedAt : ''}
                    </small>
                  </td>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        id={'status-' + item._id}
                        className="form-check-input"
                        role="switch"
                        type="checkbox"
                        checked={item.isActive}
                        disabled={busy || isError}
                        onChange={() => void toggleActive(item)}
                      />
                      <label htmlFor={'status-' + item._id} className="form-check-label small">
                        {item.isActive ? 'Published' : 'Hidden'}
                      </label>
                    </div>
                  </td>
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

      {/* Add/edit drawer: all form markup and behavior live in this page.tsx. */}
      <Offcanvas
        show={open}
        placement="end"
        onHide={closeForm}
        backdrop="static"
        keyboard={!saving}
        aria-labelledby="content-editor-title"
        style={{ width: 780, maxWidth: '100vw' }}>
        <Offcanvas.Header closeButton={!saving} className="border-bottom">
          <Offcanvas.Title id="content-editor-title">{(editing ? 'Edit ' : 'Add ') + SINGULAR.toLowerCase()}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <form onSubmit={save} noValidate>
            <fieldset disabled={saving}>
              <div className="row g-3 mb-4">
                <div className="col-12">
                  <label htmlFor="content-slug" className="form-label">
                    Slug *
                  </label>
                  <input
                    id="content-slug"
                    className="form-control"
                    value={draft.slug}
                    maxLength={120}
                    onChange={(e) => {
                      setManualSlug(true)
                      setDraft((prev) => ({ ...prev, slug: e.target.value }))
                    }}
                  />
                  {editing && <small className="text-muted">Changing the slug may change the public detail URL.</small>}
                </div>
                {NUMBER_FIELDS.map((field) => (
                  <div className="col-6 col-md-4" key={field.key}>
                    <label htmlFor={'number-' + field.key} className="form-label">
                      {field.label} *
                    </label>
                    <input
                      id={'number-' + field.key}
                      className="form-control"
                      type="number"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={draft[field.key]}
                      onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    />
                  </div>
                ))}
                <div className="col-md-4 col-6">
                  <label htmlFor="posted-at" className="form-label">
                    Posted date
                  </label>
                  <input
                    id="posted-at"
                    className="form-control"
                    type="date"
                    value={draft.postedAt}
                    onChange={(e) => setDraft((prev) => ({ ...prev, postedAt: e.target.value }))}
                  />
                </div>
                <div className="col-12">
                  <div className="form-check form-switch">
                    <input
                      id="content-publish"
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      checked={draft.isActive}
                      onChange={(e) => setDraft((prev) => ({ ...prev, isActive: e.target.checked }))}
                    />
                    <label htmlFor="content-publish" className="form-check-label">
                      Publish on website
                    </label>
                  </div>
                </div>
              </div>

              <h6 className="fw-bold border-bottom pb-2">Information</h6>
              {TEXT_FIELDS.map((field) => (
                <div className="row g-3 mb-3" key={field.key}>
                  {LANGS.map(({ code, label, dir }) => (
                    <div className="col-md-6" key={code}>
                      <label className="form-label" htmlFor={field.key + '-' + code}>
                        {field.label} ({label}){code === 'en' && field.required ? ' *' : ''}
                      </label>
                      {field.rows > 1 ? (
                        <textarea
                          id={field.key + '-' + code}
                          className="form-control"
                          rows={field.rows}
                          maxLength={20000}
                          dir={dir}
                          lang={code}
                          value={draft[field.key][code]}
                          onChange={(e) => setText(field.key, code, e.target.value)}
                        />
                      ) : (
                        <input
                          id={field.key + '-' + code}
                          className="form-control"
                          maxLength={20000}
                          dir={dir}
                          lang={code}
                          value={draft[field.key][code]}
                          onChange={(e) => setText(field.key, code, e.target.value)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
              {LIST_FIELDS.map(({ key, label }) => (
                <div key={key} className="mb-4">
                  <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                    <h6 className="fw-bold mb-0">{label}</h6>
                    <button
                      className="btn btn-sm btn-outline-primary"
                      type="button"
                      disabled={draft[key].length >= 100}
                      onClick={() => addListItem(key)}>
                      + Add item
                    </button>
                  </div>
                  {!draft[key].length && <p className="small text-muted">No items added.</p>}
                  {draft[key].map((item, index) => (
                    <div key={index} className="border rounded p-3 mb-2">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                        <span className="fw-semibold small">Item {index + 1}</span>
                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            aria-label="Move item up"
                            disabled={index === 0}
                            onClick={() => moveListItem(key, index, -1)}>
                            ↑
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            aria-label="Move item down"
                            disabled={index === draft[key].length - 1}
                            onClick={() => moveListItem(key, index, 1)}>
                            ↓
                          </button>
                          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeListItem(key, index)}>
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="row g-2">
                        {LANGS.map(({ code, label: language, dir }) => (
                          <div className="col-md-6" key={code}>
                            <label className="form-label small" htmlFor={key + '-' + index + '-' + code}>
                              {language}
                              {code === 'en' ? ' *' : ''}
                            </label>
                            <textarea
                              id={key + '-' + index + '-' + code}
                              rows={3}
                              className="form-control"
                              dir={dir}
                              lang={code}
                              value={item[code]}
                              maxLength={20000}
                              onChange={(e) => setListItem(key, index, code, e.target.value)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
              <h6 className="fw-bold border-bottom pb-2 mt-4">Image</h6>
              {(preview || canPreview(draft.imageUrl)) && (
                <img
                  key={preview || draft.imageUrl}
                  src={preview || draft.imageUrl}
                  alt="Current image preview"
                  className="rounded border mb-3"
                  style={{ width: 240, maxWidth: '100%', height: 146, objectFit: 'cover' }}
                />
              )}
              <div className="mb-2">
                <label htmlFor="content-image-url" className="form-label">
                  Image URL or public asset path
                </label>
                <input
                  id="content-image-url"
                  className="form-control"
                  maxLength={2048}
                  value={draft.imageUrl}
                  placeholder="https://... or /img/example.webp"
                  onChange={(e) => setDraft((prev) => ({ ...prev, imageUrl: e.target.value }))}
                />
                {draft.imageUrl.startsWith('/') && <small className="text-muted">A website-local path may not preview in the admin panel.</small>}
              </div>
              <label htmlFor="content-image-file" className="form-label">
                Upload new image
              </label>
              <input ref={fileInput} id="content-image-file" type="file" accept="image/*" className="form-control" onChange={chooseImage} />
              <small className="text-muted">Maximum 10 MB. Replaces the stored image on save.</small>
              <div className="d-flex flex-wrap gap-2 mt-2">
                {image && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearFile}>
                    Cancel upload
                  </button>
                )}
                {(image || draft.imageUrl) && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      clearFile()
                      setDraft((prev) => ({ ...prev, imageUrl: '' }))
                    }}>
                    Remove image
                  </button>
                )}
              </div>
            </fieldset>
            {formError && (
              <div role="alert" className="alert alert-danger mt-3">
                {formError}
              </div>
            )}
            <div className="d-flex justify-content-end gap-2 border-top pt-3 mt-3">
              <button type="button" className="btn btn-light" disabled={saving} onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Add ' + SINGULAR.toLowerCase()}
              </button>
            </div>
          </form>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  )
}
