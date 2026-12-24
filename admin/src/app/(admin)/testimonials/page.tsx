'use client'

import { useState, type FormEvent } from 'react'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { toast } from 'react-toastify'
import {
  useGetAdminTestimonialsContentQuery,
  useCreateTestimonialContentMutation,
  useUpdateTestimonialContentMutation,
  useDeleteTestimonialContentMutation,
  type TestimonialContent,
  type TestimonialContentText,
  type TestimonialLocalized,
} from '@/store/testimonialsContentApi'

type Localized = TestimonialLocalized
type Lang = 'en' | 'ar'
type StatusFilter = 'all' | 'active' | 'inactive'
const LABEL = 'Testimonials'
const SINGULAR = 'Testimonial'
const LANGS = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
] as const

const TEXT_FIELDS = [
  { key: 'clientName', label: 'Client name', required: true, rows: 1 },
  { key: 'company', label: 'Company', required: false, rows: 1 },
  { key: 'role', label: 'Role', required: false, rows: 1 },
  { key: 'city', label: 'City', required: false, rows: 1 },
  { key: 'quote', label: 'Review', required: true, rows: 5 },
] as const
type TextKey = (typeof TEXT_FIELDS)[number]['key']
const NUMBER_FIELDS = [
  { key: 'order', label: 'Display order', min: 0, max: 100000, step: 1 },
  { key: 'rating', label: 'Rating (1–5)', min: 1, max: 5, step: 1 },
] as const
type NumberKey = (typeof NUMBER_FIELDS)[number]['key']

type Draft = Omit<TestimonialContentText, NumberKey> & {
  [K in NumberKey]: string
}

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
  clientName: blank(),
  company: blank(),
  role: blank(),
  city: blank(),
  quote: blank(),
  rating: '5',
  order: String(order),
  isActive: false,
})
const fromRecord = (item: TestimonialContent): Draft => ({
  slug: item.slug,
  clientName: trim(item.clientName),
  company: trim(item.company),
  role: trim(item.role),
  city: trim(item.city),
  quote: trim(item.quote),
  rating: String(item.rating),
  order: String(item.order),
  isActive: Boolean(item.isActive),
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

export default function TestimonialAdminPage() {
  const { data: items = [], isLoading, isFetching, isError, error, refetch } = useGetAdminTestimonialsContentQuery()
  const [createItem, { isLoading: creating }] = useCreateTestimonialContentMutation()
  const [updateItem, { isLoading: updating }] = useUpdateTestimonialContentMutation()
  const [deleteItem, { isLoading: deleting }] = useDeleteTestimonialContentMutation()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<TestimonialContent | null>(null)
  const [draft, setDraft] = useState<Draft>(() => newDraft(0))
  const [formError, setFormError] = useState('')
  const [manualSlug, setManualSlug] = useState(false)

  const saving = creating || updating
  const busy = saving || deleting
  const nextOrder = Math.min(100000, items.reduce((max, item) => Math.max(max, item.order), -1) + 1)
  const activeCount = items.filter((item) => item.isActive).length
  const term = search.trim().toLowerCase()
  const visible = items.filter(
    (item) =>
      (filter === 'all' || item.isActive === (filter === 'active')) &&
      [item.slug, ...TEXT_FIELDS.flatMap(({ key }) => [item[key]?.en, item[key]?.ar])].some((value) => (value ?? '').toLowerCase().includes(term)),
  )

  const openForm = (item?: TestimonialContent) => {
    setEditing(item ?? null)
    setDraft(item ? fromRecord(item) : newDraft(nextOrder))
    setManualSlug(Boolean(item))
    setFormError('')

    setOpen(true)
  }
  const closeForm = () => {
    if (saving) return
    setOpen(false)
    setFormError('')
  }

  const setText = (key: TextKey, lang: Lang, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [key]: { ...prev[key], [lang]: value },
      ...(key === 'clientName' && lang === 'en' && !editing && !manualSlug ? { slug: makeSlug(value) } : {}),
    }))
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return
    setFormError('')
    const slug = draft.slug.trim().toLowerCase()
    const data: TestimonialContentText = {
      slug,
      clientName: trim(draft.clientName),
      company: trim(draft.company),
      role: trim(draft.role),
      city: trim(draft.city),
      quote: trim(draft.quote),
      rating: Number(draft.rating),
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

    if (invalid) {
      setFormError(invalid)
      return
    }

    try {
      if (editing) {
        await updateItem({ id: editing._id, data }).unwrap()
        toast.success(SINGULAR + ' updated successfully.')
      } else {
        await createItem({ data }).unwrap()
        toast.success(SINGULAR + ' added successfully.')
      }
      setOpen(false)
    } catch (err) {
      const message = errorMessage(err, 'Unable to save ' + SINGULAR.toLowerCase() + '.')
      setFormError(message)
      toast.error(message)
    }
  }

  const remove = async (item: TestimonialContent) => {
    if (busy || !window.confirm('Delete "' + (item.clientName.en || item.slug) + '"?')) return
    try {
      await deleteItem(item._id).unwrap()
      toast.success(SINGULAR + ' deleted.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete record.'))
    }
  }
  const toggleActive = async (item: TestimonialContent) => {
    if (busy) return
    try {
      // A status-only PATCH preserves all other saved fields.
      await updateItem({ id: item._id, data: { isActive: !item.isActive } }).unwrap()
      toast.success(item.isActive ? 'Record hidden.' : 'Record published.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to update status.'))
    }
  }

  return (
    <div className="p-2 p-md-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h4 className="mb-1">{LABEL}</h4>
          <p className="text-muted mb-0">Manage genuine client names, written reviews and ratings.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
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

                <th scope="col">Client</th>
                <th scope="col">Review</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-5">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && !isError && visible.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-5">
                    {items.length ? 'No records match your filters.' : 'No testimonials yet. Add a verified client review.'}
                  </td>
                </tr>
              )}
              {visible.map((item) => (
                <tr key={item._id}>
                  <td>{item.order}</td>

                  <td style={{ minWidth: 175, maxWidth: 320 }}>
                    <div className="fw-semibold text-break">{item.clientName.en || item.slug}</div>
                    {item.clientName.ar && (
                      <div className="small text-muted text-break" dir="rtl" lang="ar">
                        {item.clientName.ar}
                      </div>
                    )}
                    <div className="small text-muted text-break">/{item.slug}</div>
                  </td>
                  <td style={{ minWidth: 140, maxWidth: 340 }} className="text-break">
                    <div className="small">{item.company.en || item.role.en || item.city.en}</div>
                    <div>
                      {item.rating}/5 · {item.quote.en.length > 110 ? item.quote.en.slice(0, 110) + '…' : item.quote.en}
                    </div>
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
