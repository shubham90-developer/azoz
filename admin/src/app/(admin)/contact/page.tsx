'use client'
import { useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  useGetContactPageQuery,
  useUpdateContactPageMutation,
  useGetQuotationEnquiriesQuery,
  useUpdateQuotationStatusMutation,
  useDeleteQuotationEnquiryMutation,
  useUploadCatalogueMutation,
  useDeleteCatalogueMutation,
  type Language,
  type LanguageContent,
  type ContactContent,
  type ContactEnquiry,
  type EnquiryStatus,
  type FieldKey,
  type OptionKey,
} from '@/store/contactPageApi'

type TextKey = Exclude<keyof LanguageContent, 'sections' | 'fields' | 'options'>
const groups: { title: string; keys: TextKey[] }[] = [
  { title: 'Page heading', keys: ['eyebrow', 'heading', 'description'] },
  { title: 'Contact information & map', keys: ['locationLabel', 'address', 'emailLabel', 'email', 'phoneLabel', 'phone', 'mapEmbedUrl'] },
  { title: 'Quotation form', keys: ['formTitle', 'formDescription', 'submitLabel', 'successMessage'] },
]
const fieldKeys: FieldKey[] = [
  'fullName',
  'companyName',
  'mobile',
  'email',
  'location',
  'projectType',
  'operableWallSystem',
  'width',
  'height',
  'area',
  'timeline',
  'floorPlan',
  'sitePhotos',
  'details',
]
const optionKeys: OptionKey[] = ['location', 'projectType', 'operableWallSystem', 'timeline']
const statuses: EnquiryStatus[] = ['new', 'in-progress', 'resolved']
const label = (s: string) => s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
function errorMessage(error: unknown) {
  const e = error as { data?: { message?: string; errors?: { message: string; path?: (string | number)[] }[] } }
  return (
    e?.data?.message || e?.data?.errors?.map((x) => `${x.path?.join('.') || 'Field'}: ${x.message}`).join('; ') || 'Request failed. Please try again.'
  )
}
function SettingsEditor({
  content,
  lang,
  catalogueLabel,
}: {
  content: LanguageContent
  lang: Language
  catalogueLabel: ContactContent['catalogueLabel']
}) {
  const [draft, setDraft] = useState<LanguageContent>(() => structuredClone(content))
  const [options, setOptions] = useState<Record<OptionKey, string>>(() => ({
    location: content.options.location.join('\n'),
    projectType: content.options.projectType.join('\n'),
    operableWallSystem: content.options.operableWallSystem.join('\n'),
    timeline: content.options.timeline.join('\n'),
  }))
  const [buttonLabel, setButtonLabel] = useState(catalogueLabel[lang])
  const [update, { isLoading }] = useUpdateContactPageMutation()
  const reset = (value: LanguageContent) => {
    setDraft(structuredClone(value))
    setOptions({
      location: value.options.location.join('\n'),
      projectType: value.options.projectType.join('\n'),
      operableWallSystem: value.options.operableWallSystem.join('\n'),
      timeline: value.options.timeline.join('\n'),
    })
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const parsed = Object.fromEntries(
      optionKeys.map((k) => [
        k,
        [
          ...new Set(
            options[k]
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          ),
        ],
      ]),
    ) as Record<OptionKey, string[]>
    if (optionKeys.some((k) => !parsed[k].length)) {
      toast.error('Each dropdown must have at least one option')
      return
    }
    try {
      const payload = { ...draft, options: parsed }
      const saved = await update({
        ...(lang === 'ar' ? { ar: payload } : payload),
        catalogueLabel: { ...catalogueLabel, [lang]: buttonLabel },
      }).unwrap()
      reset(lang === 'ar' ? saved.ar : saved)
      setButtonLabel(saved.catalogueLabel[lang])
      toast.success('Contact page updated successfully')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  return (
    <form onSubmit={save}>
      <fieldset disabled={isLoading} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="card card-body mb-3">
          <label className="form-label" htmlFor="catalogue-label">
            Catalogue button label
          </label>
          <input id="catalogue-label" required className="form-control" value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} />
        </div>
        {groups.map((group) => (
          <div className="card mb-3" key={group.title}>
            <div className="card-header">
              <h5 className="mb-0">{group.title}</h5>
            </div>
            <div className="card-body row g-3">
              {group.keys.map((key) => (
                <div className={/description|mapEmbedUrl|successMessage/i.test(key) ? 'col-12' : 'col-md-6'} key={key}>
                  <label className="form-label" htmlFor={key}>
                    {label(key)}
                  </label>
                  {/description/i.test(key) ? (
                    <textarea
                      id={key}
                      className="form-control"
                      rows={3}
                      value={draft[key]}
                      onChange={(e) => setDraft((p) => ({ ...p, [key]: e.target.value }))}
                    />
                  ) : (
                    <input
                      id={key}
                      className="form-control"
                      type={key === 'email' ? 'email' : key === 'mapEmbedUrl' ? 'url' : 'text'}
                      required={key === 'email' || key === 'mapEmbedUrl'}
                      value={draft[key]}
                      onChange={(e) => setDraft((p) => ({ ...p, [key]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">Form section headings</h5>
          </div>
          <div className="card-body row g-3">
            {draft.sections.map((s, i) => (
              <div className="col-md-6" key={i}>
                <label className="form-label" htmlFor={`section-${i}`}>
                  Section {i + 1}
                </label>
                <input
                  required
                  id={`section-${i}`}
                  className="form-control"
                  value={s}
                  onChange={(e) => setDraft((p) => ({ ...p, sections: p.sections.map((v, j) => (j === i ? e.target.value : v)) }))}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">Form fields</h5>
          </div>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Label</th>
                  <th>Placeholder</th>
                  <th>Required</th>
                </tr>
              </thead>
              <tbody>
                {fieldKeys.map((key) => (
                  <tr key={key}>
                    <td>{label(key)}</td>
                    <td>
                      <input
                        aria-label={`${key} label`}
                        required
                        className="form-control"
                        value={draft.fields[key].label}
                        onChange={(e) => setDraft((p) => ({ ...p, fields: { ...p.fields, [key]: { ...p.fields[key], label: e.target.value } } }))}
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`${key} placeholder`}
                        className="form-control"
                        value={draft.fields[key].placeholder}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, fields: { ...p.fields, [key]: { ...p.fields[key], placeholder: e.target.value } } }))
                        }
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`${key} required`}
                        type="checkbox"
                        className="form-check-input"
                        disabled={lang === 'ar'}
                        checked={draft.fields[key].required}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, fields: { ...p.fields, [key]: { ...p.fields[key], required: e.target.checked } } }))
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">Dropdown options</h5>
          </div>
          <div className="card-body row g-3">
            {optionKeys.map((key) => (
              <div className="col-md-6" key={key}>
                <label className="form-label" htmlFor={`option-${key}`}>
                  {label(key)}
                </label>
                <textarea
                  required
                  id={`option-${key}`}
                  rows={6}
                  className="form-control"
                  value={options[key]}
                  onChange={(e) => setOptions((p) => ({ ...p, [key]: e.target.value }))}
                />
                <small className="text-muted">One option per line</small>
              </div>
            ))}
          </div>
        </div>
        <div className="d-flex gap-2 mb-4">
          <button className="btn btn-primary" type="submit">
            {isLoading ? 'Saving...' : 'Save changes'}
          </button>
          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={() => {
              reset(content)
              setButtonLabel(catalogueLabel[lang])
            }}>
            Reset
          </button>
        </div>
      </fieldset>
    </form>
  )
}
function CatalogueManager({ content, lang }: { content: ContactContent; lang: Language }) {
  const [file, setFile] = useState<File | null>(null)
  const [inputKey, setInputKey] = useState(0)
  const [upload, { isLoading: uploading }] = useUploadCatalogueMutation()
  const [remove, { isLoading: removing }] = useDeleteCatalogueMutation()
  const current = content.catalogue[lang]
  async function save() {
    if (!file || !file.name.toLowerCase().endsWith('.pdf') || file.size > 10 * 1024 * 1024) {
      toast.error('Select a PDF up to 10 MB')
      return
    }
    try {
      await upload({ lang, file }).unwrap()
      setFile(null)
      setInputKey((k) => k + 1)
      toast.success('Catalogue uploaded')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  async function deleteFile() {
    if (!window.confirm('Remove this catalogue?')) return
    try {
      await remove(lang).unwrap()
      toast.success('Catalogue removed')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  return (
    <div className="card mb-3">
      <div className="card-header">
        <h5 className="mb-0">{lang === 'en' ? 'English' : 'Arabic'} catalogue PDF</h5>
      </div>
      <div className="card-body">
        {current ? (
          <p>
            <a href={current.url} target="_blank" rel="noopener noreferrer">
              {current.originalName}
            </a>
          </p>
        ) : (
          <p>No catalogue uploaded.</p>
        )}
        <input
          key={inputKey}
          type="file"
          accept="application/pdf,.pdf"
          className="form-control mb-2"
          disabled={uploading || removing}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-primary" disabled={!file || uploading || removing} onClick={save}>
            {uploading ? 'Uploading...' : current ? 'Replace PDF' : 'Upload PDF'}
          </button>
          {current && (
            <button type="button" className="btn btn-outline-danger" disabled={uploading || removing} onClick={deleteFile}>
              Remove PDF
            </button>
          )}
        </div>
        <small className="text-muted">PDF only, maximum 10 MB.</small>
      </div>
    </div>
  )
}
function Settings() {
  const [lang, setLang] = useState<Language>('en')
  const { data, isLoading, isError, refetch } = useGetContactPageQuery()
  if (isLoading) return <p>Loading contact page...</p>
  if (isError || !data)
    return (
      <div className="alert alert-danger">
        Unable to load contact page.{' '}
        <button className="btn btn-sm btn-outline-danger" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    )
  const { ar, catalogue, catalogueLabel, ...english } = data
  void catalogue
  return (
    <>
      <div className="d-flex gap-2 mb-3">
        {(['en', 'ar'] as const).map((l) => (
          <button
            key={l}
            type="button"
            className={`btn ${lang === l ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => {
              if (l !== lang && window.confirm('Switch language? Unsaved changes will be discarded.')) setLang(l)
            }}>
            {l === 'en' ? 'English' : 'Arabic'}
          </button>
        ))}
      </div>
      <CatalogueManager key={`pdf-${lang}`} content={data} lang={lang} />
      <SettingsEditor key={lang} content={lang === 'ar' ? ar : english} lang={lang} catalogueLabel={catalogueLabel} />
    </>
  )
}
function Enquiries() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<EnquiryStatus | ''>('')
  const [selected, setSelected] = useState<string | null>(null)
  const { currentData: data, isFetching, isError, refetch } = useGetQuotationEnquiriesQuery({ page, limit: 20, ...(status ? { status } : {}) })
  const [update, { isLoading: updating }] = useUpdateQuotationStatusMutation()
  const [deleteEnquiry, { isLoading: deleting }] = useDeleteQuotationEnquiryMutation()
  const detail = data?.data.find((e) => e._id === selected)
  async function remove(e: ContactEnquiry) {
    if (!window.confirm(`Delete the quotation enquiry from ${e.fullName || 'this customer'}? This action cannot be undone.`)) return
    try {
      await deleteEnquiry(e._id).unwrap()
      if (selected === e._id) setSelected(null)
      toast.success('Quotation enquiry deleted successfully')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  async function change(e: ContactEnquiry, value: EnquiryStatus) {
    try {
      await update({ id: e._id, status: value }).unwrap()
      toast.success('Status updated')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  return (
    <div className="card">
      <div className="card-header d-flex flex-wrap gap-2 align-items-center">
        <h5 className="mb-0 me-auto">Quotation enquiries ({data?.total ?? 0})</h5>
        <select
          aria-label="Filter by status"
          className="form-select w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as EnquiryStatus | '')
            setPage(1)
            setSelected(null)
          }}>
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="btn btn-outline-primary" onClick={() => refetch()}>
          Refresh
        </button>
      </div>
      {isError ? (
        <div className="alert alert-danger m-3">Unable to load enquiries.</div>
      ) : isFetching && !data ? (
        <p className="p-3">Loading enquiries...</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email / Mobile</th>
                <th>Project</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data?.data.map((e) => (
                <tr key={e._id}>
                  <td>
                    {e.fullName || '—'}
                    <div className="text-muted">{e.companyName}</div>
                  </td>
                  <td>
                    {e.email}
                    <div>{e.mobile}</div>
                  </td>
                  <td>
                    {e.projectType}
                    <div>{e.location}</div>
                  </td>
                  <td>{new Date(e.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select
                      aria-label={`Status for ${e.fullName}`}
                      className="form-select form-select-sm"
                      disabled={updating}
                      value={e.status}
                      onChange={(ev) => change(e, ev.target.value as EnquiryStatus)}>
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => setSelected(e._id)}>
                        View
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={deleting}
                        onClick={() => remove(e)}
                        aria-label={`Delete quotation enquiry from ${e.fullName || 'customer'}`}
                        title="Delete enquiry">
                        <i className="ri-delete-bin-line" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!data?.data.length && (
                <tr>
                  <td colSpan={6} className="text-center">
                    No enquiries found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <div className="card-body d-flex gap-2 align-items-center">
        <button
          className="btn btn-outline-secondary"
          disabled={page <= 1 || isFetching}
          onClick={() => {
            setPage((p) => p - 1)
            setSelected(null)
          }}>
          Previous
        </button>
        <span>Page {page}</span>
        <button
          className="btn btn-outline-secondary"
          disabled={!data || page * 20 >= data.total || isFetching}
          onClick={() => {
            setPage((p) => p + 1)
            setSelected(null)
          }}>
          Next
        </button>
      </div>
      {detail && (
        <div className="card-body border-top">
          <div className="d-flex justify-content-between">
            <h5>Enquiry details</h5>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
          <div className="row g-3">
            {fieldKeys
              .filter((k) => k !== 'floorPlan' && k !== 'sitePhotos')
              .map((k) => (
                <div className="col-md-6" key={k}>
                  <strong>{label(k)}</strong>
                  <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{detail[k] ?? '—'}</div>
                </div>
              ))}
            {(['floorPlan', 'sitePhotos'] as const).map((k) => (
              <div className="col-md-6" key={k}>
                <strong>{label(k)}</strong>
                {detail[k]?.length ? (
                  detail[k].map((a, i) => (
                    <div key={`${a.publicId}-${i}`}>
                      {a.originalName}
                      <small className="d-block text-muted" style={{ overflowWrap: 'anywhere' }}>
                        {a.publicId}
                      </small>
                    </div>
                  ))
                ) : (
                  <div>No attachments</div>
                )}
              </div>
            ))}
          </div>
          <small className="text-muted">Attachments are private. A signed download endpoint is required to open them.</small>
        </div>
      )}
    </div>
  )
}
export default function ContactPage() {
  const [tab, setTab] = useState<'settings' | 'enquiries'>('settings')
  return (
    <div className="container-fluid">
      <h4 className="mb-3">Contact Page Management</h4>
      <div className="nav nav-tabs mb-3">
        <button type="button" className={`nav-link ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
          Contact Page Settings
        </button>
        <button type="button" className={`nav-link ${tab === 'enquiries' ? 'active' : ''}`} onClick={() => setTab('enquiries')}>
          Quotation Enquiries
        </button>
      </div>
      {tab === 'settings' ? <Settings /> : <Enquiries />}
    </div>
  )
}
