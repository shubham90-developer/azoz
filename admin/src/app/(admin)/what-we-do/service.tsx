/* eslint-disable @next/next/no-img-element */
'use client'
import { createContext, useContext, useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  useLazyGetServiceByIdQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useUpsertServicesSectionMutation,
  useUploadServiceImageMutation,
  type ServiceSummary,
  type Json,
  type Payload,
} from '@/store/servicesApi'
import { serviceTemplate, sectionTemplate } from './templates'

const UploadLock = createContext<(v: boolean) => void>(() => {})
const obj = (v: Json | undefined): v is Payload => !!v && typeof v === 'object' && !Array.isArray(v)
const label = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
export const errorText = (e: unknown) => {
  const x = e as { data?: { message?: string; errors?: { field: string; message: string }[] } }
  return x?.data?.errors?.map((v) => `${v.field}: ${v.message}`).join('; ') || x?.data?.message || 'Request failed'
}
export const preview = (url: string) => (url.startsWith('/') ? `${(process.env.NEXT_PUBLIC_WEBSITE_URL || '').replace(/\/$/, '')}${url}` : url)
// Keep only fields declared by the template; retain empty arrays and false values.
export function normalize(t: Json, v: Json | undefined): Json {
  if (Array.isArray(t)) return Array.isArray(v) ? v.map((x) => normalize(t[0], x)) : []
  if (obj(t)) return Object.fromEntries(Object.entries(t).map(([k, x]) => [k, normalize(x, obj(v) ? v[k] : undefined)]))
  return typeof v === typeof t ? v! : t
}
export function fresh(t: Json): Json {
  if (Array.isArray(t)) return []
  if (obj(t)) return Object.fromEntries(Object.entries(t).map(([k, v]) => [k, fresh(v)]))
  return t
}

type EditorProps = { name: string; value: Json; template: Json; onChange: (v: Json) => void; disabled: boolean }
export function Field({ name, value, template, onChange, disabled }: EditorProps) {
  const [upload, state] = useUploadServiceImageMutation()
  const lockPage = useContext(UploadLock)
  const [pending, setPending] = useState(false)
  const locked = disabled || pending || state.isLoading
  if (Array.isArray(template)) {
    const values = Array.isArray(value) ? value : []
    return (
      <div className="border rounded p-3 mb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <strong>
            {label(name)} ({values.length})
          </strong>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            disabled={disabled || !template.length}
            onClick={() => onChange([...values, fresh(template[0])])}>
            + Add item
          </button>
        </div>
        {values.map((v, i) => (
          <div className="border rounded p-2 mb-2" key={i}>
            <div className="d-flex justify-content-between mb-2">
              <span>Item {i + 1}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                disabled={disabled}
                onClick={() => onChange(values.filter((_, j) => j !== i))}>
                Remove
              </button>
            </div>
            <Field
              name={`Item ${i + 1}`}
              value={v}
              template={template[0]}
              disabled={disabled}
              onChange={(x) => onChange(values.map((a, j) => (j === i ? x : a)))}
            />
          </div>
        ))}
      </div>
    )
  }
  if (obj(template)) {
    const data = obj(value) ? value : {}
    const change = (k: string, v: Json) => onChange({ ...data, [k]: v })
    if (typeof template.en === 'string' && typeof template.ar === 'string')
      return (
        <div className="mb-3">
          <label className="form-label fw-semibold">{label(name)}</label>
          <div className="row g-2">
            {(['en', 'ar'] as const).map((lang) => (
              <div className="col-12 col-md-6" key={lang}>
                <label className="form-label small">{lang === 'en' ? 'English' : 'Arabic'}</label>
                <textarea
                  className="form-control"
                  rows={2}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  disabled={disabled}
                  value={String(data[lang] ?? '')}
                  onChange={(e) => change(lang, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )
    if (obj(template.en) && obj(template.ar) && 'url' in template.en && 'alt' in template)
      return (
        <div className="border rounded p-3 mb-3">
          <strong>{label(name)}</strong>
          <div className="row g-3 mt-1">
            {(['en', 'ar'] as const).map((lang) => {
              const media = obj(data[lang]) ? (data[lang] as Payload) : {}
              const url = String(media.url ?? '')
              return (
                <div className="col-12 col-md-6" key={lang}>
                  <label className="form-label">{lang === 'en' ? 'English' : 'Arabic'} image</label>
                  {url && (
                    <img
                      src={preview(url)}
                      alt="Preview"
                      className="rounded border d-block mb-2"
                      style={{ width: '100%', height: 150, objectFit: 'contain' }}
                    />
                  )}
                  <input
                    className="form-control mb-2"
                    value={url}
                    disabled={locked}
                    placeholder="Image URL"
                    onChange={(e) => change(lang, { url: e.target.value, publicId: '' })}
                  />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="form-control"
                    disabled={locked}
                    onChange={async (e) => {
                      const f = e.target.files?.[0]
                      e.target.value = ''
                      if (!f) return
                      if (f.size > 10 * 1024 * 1024) {
                        toast.error('Maximum image size is 10 MB')
                        return
                      }
                      setPending(true)
                      lockPage(true)
                      try {
                        const result = await upload({ file: f, language: lang }).unwrap()
                        change(lang, { url: result.url, publicId: result.publicId })
                        toast.success('Image uploaded')
                      } catch (err) {
                        toast.error(errorText(err))
                      } finally {
                        setPending(false)
                        lockPage(false)
                      }
                    }}
                  />
                </div>
              )
            })}
          </div>
          <div className="mt-3">
            <Field name="Alt text" template={template.alt} value={data.alt ?? template.alt} disabled={locked} onChange={(v) => change('alt', v)} />
          </div>
        </div>
      )
    return (
      <div className="border rounded p-3 mb-3">
        <h6>{label(name)}</h6>
        {Object.entries(template).map(([k, t]) => (
          <Field key={k} name={k} template={t} value={data[k] ?? fresh(t)} disabled={disabled} onChange={(v) => change(k, v)} />
        ))}
      </div>
    )
  }
  if (typeof template === 'boolean')
    return (
      <div className="form-check form-switch mb-3">
        <input
          type="checkbox"
          className="form-check-input"
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="form-check-label">{label(name)}</span>
      </div>
    )
  return (
    <label className="d-block mb-3">
      <span className="form-label">{label(name)}</span>
      <input
        className="form-control"
        type={typeof template === 'number' ? 'number' : 'text'}
        min={name === 'rating' ? 1 : 0}
        max={name === 'rating' ? 5 : undefined}
        value={String(value ?? '')}
        disabled={disabled}
        onChange={(e) => onChange(typeof template === 'number' ? Number(e.target.value) : e.target.value)}
      />
    </label>
  )
}

export default function ServiceDrawer({ service, nextOrder, section }: { service?: ServiceSummary; nextOrder?: number; section?: Payload }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Payload>({})
  const [tab, setTab] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [load] = useLazyGetServiceByIdQuery()
  const [create] = useCreateServiceMutation()
  const [update] = useUpdateServiceMutation()
  const [saveSection] = useUpsertServicesSectionMutation()
  const common = section !== undefined
  const template = (common ? sectionTemplate : serviceTemplate) as Payload
  const keys = common
    ? Object.keys(template)
    : [
        'card',
        'slug',
        'order',
        'isActive',
        'showOnHome',
        ...Object.keys(template).filter((k) => !['card', 'slug', 'order', 'isActive', 'showOnHome'].includes(k)),
      ]
  const locked = busy || uploading
  async function show() {
    setBusy(true)
    try {
      const data = common
        ? normalize(template, section)
        : service
          ? normalize(template, await load(service._id, false).unwrap())
          : { ...(fresh(template) as Payload), order: nextOrder ?? 0 }
      setDraft(data as Payload)
      setTab(keys[0])
      setOpen(true)
    } catch (e) {
      toast.error(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  function close() {
    if (!locked && window.confirm('Discard unsaved changes?')) setOpen(false)
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (locked) return
    setBusy(true)
    try {
      if (common) await saveSection(draft).unwrap()
      else if (service) await update({ id: service._id, data: draft }).unwrap()
      else await create(draft).unwrap()
      toast.success('Saved successfully')
      setOpen(false)
    } catch (e) {
      toast.error(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <button type="button" className={service ? 'btn btn-soft-dark' : 'btn btn-primary'} disabled={locked} onClick={show}>
        {busy ? 'Loading...' : common ? 'Edit section' : service ? 'Edit' : '+ Add service'}
      </button>
      {open && (
        <UploadLock.Provider value={setUploading}>
          <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: 'rgba(0,0,0,.5)', zIndex: 1040 }} onClick={close} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Service editor"
            className="position-fixed top-0 end-0 bg-white shadow-lg d-flex flex-column"
            style={{ width: 850, maxWidth: '100%', height: '100dvh', zIndex: 1050 }}>
            <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="mb-0">{common ? 'Home / Listing settings' : service ? 'Edit Service' : 'Add Service'}</h5>
              <button type="button" className="btn btn-sm btn-danger" disabled={locked} onClick={close}>
                ✕
              </button>
            </div>
            <form onSubmit={save} className="d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
              <div className="p-3 flex-grow-1" style={{ overflowY: 'auto', minHeight: 0 }}>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {keys.map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`btn btn-sm ${tab === k ? 'btn-primary' : 'btn-outline-secondary'}`}
                      disabled={locked}
                      onClick={() => setTab(k)}>
                      {label(k)}
                    </button>
                  ))}
                </div>
                <Field
                  key={tab}
                  name={tab}
                  template={template[tab]}
                  value={draft[tab] ?? fresh(template[tab])}
                  disabled={locked}
                  onChange={(v) => setDraft((old) => ({ ...old, [tab]: v }))}
                />
              </div>
              <div className="border-top p-3 d-flex justify-content-end flex-wrap gap-2">
                <button type="button" className="btn btn-light" disabled={locked} onClick={close}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ position: 'static', width: 'auto' }} disabled={locked}>
                  {busy ? 'Saving...' : uploading ? 'Uploading...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </UploadLock.Provider>
      )}
    </>
  )
}
