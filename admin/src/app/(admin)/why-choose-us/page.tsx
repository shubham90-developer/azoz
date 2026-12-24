/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from 'react'
import { toast } from 'react-toastify'
import {
  useGetWhyChooseUsContentQuery,
  useUpdateWhyChooseUsContentMutation,
  type WhyChooseUsContent,
  type WhyChooseUsContentText,
  type WhyChooseUsLocalized,
} from '@/store/whyChooseUsContentApi'

type Localized = WhyChooseUsLocalized
type Lang = 'en' | 'ar'
const LABEL = 'Why Choose Us'
const LANGS = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
] as const
const TEXT_FIELDS = [{ key: 'title', label: 'Title', required: true, rows: 1 }] as const
type TextKey = (typeof TEXT_FIELDS)[number]['key']
const LIST_FIELDS = [
  { key: 'paragraphs', label: 'Description paragraphs' },
  { key: 'features', label: 'Key features' },
] as const
type ListKey = (typeof LIST_FIELDS)[number]['key']
type Draft = Omit<WhyChooseUsContentText, 'imageUrl'> & { imageUrl: string }

const blank = (): Localized => ({ en: '', ar: '' })
const trim = (value?: Localized): Localized => ({ en: value?.en?.trim() ?? '', ar: value?.ar?.trim() ?? '' })
const initialDraft = (): Draft => ({
  title: blank(),
  paragraphs: [],
  features: [],
  imageUrl: '',
})
const fromRecord = (item: WhyChooseUsContent): Draft => ({
  title: trim(item.title),
  paragraphs: (item.paragraphs ?? []).map(trim),
  features: (item.features ?? []).map(trim),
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

export default function WhyChooseUsAdminPage() {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetWhyChooseUsContentQuery()
  const [updateContent, { isLoading: saving }] = useUpdateWhyChooseUsContentMutation()
  const [draft, setDraft] = useState<Draft>(initialDraft)
  const [dirty, setDirty] = useState(false)
  const [errorText, setErrorText] = useState('')
  const dirtyRef = useRef(false)
  const [image, setImage] = useState<File>()
  const [preview, setPreview] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const savedImageUrl = useRef('')

  // Background refreshes must never overwrite unsaved edits.
  useEffect(() => {
    if (data && !dirtyRef.current) {
      setDraft(fromRecord(data))
      savedImageUrl.current = data.image?.url ?? ''
    }
  }, [data])

  const markDirty = () => {
    dirtyRef.current = true
    setDirty(true)
  }
  const change = (fn: (previous: Draft) => Draft) => {
    markDirty()
    setDraft(fn)
  }
  const setText = (key: TextKey, lang: Lang, value: string) => change((prev) => ({ ...prev, [key]: { ...prev[key], [lang]: value } }))
  const addListItem = (key: ListKey) => {
    change((prev) => ({ ...prev, [key]: [...prev[key], blank()] }))
  }
  const setListItem = (key: ListKey, index: number, lang: Lang, value: string) => {
    change((prev) => ({ ...prev, [key]: prev[key].map((item, i) => (i === index ? { ...item, [lang]: value } : item)) }))
  }
  const removeListItem = (key: ListKey, index: number) => {
    change((prev) => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) }))
  }
  const moveListItem = (key: ListKey, index: number, delta: number) => {
    change((prev) => {
      const items = [...prev[key]]
      const to = index + delta
      if (to < 0 || to >= items.length) return prev
      ;[items[index], items[to]] = [items[to], items[index]]
      return { ...prev, [key]: items }
    })
  }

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

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) {
      clearFile()
      toast.error('Choose an image of 10 MB or smaller.')
      return
    }
    setImage(file)
    markDirty()
  }

  const resetFromRecord = (record: WhyChooseUsContent) => {
    dirtyRef.current = false
    setDirty(false)
    setDraft(fromRecord(record))
    setErrorText('')
    savedImageUrl.current = record.image?.url ?? ''
    clearFile()
  }
  const reload = async () => {
    if (saving || (dirty && !window.confirm('Discard unsaved changes and reload the saved content?'))) return
    const result = await refetch()
    if (result.data && !result.error) resetFromRecord(result.data)
    else toast.error(errorMessage(result.error, 'Unable to reload content.'))
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving || !data || !dirty) return
    setErrorText('')
    const payload: WhyChooseUsContentText = {
      title: trim(draft.title),
      paragraphs: draft.paragraphs.map(trim),
      features: draft.features.map(trim),
    }
    let invalid = ''
    for (const field of TEXT_FIELDS) {
      const value = payload[field.key]
      if (field.required && !value.en) {
        invalid = field.label + ' (English) is required.'
        break
      }
      if (value.en.length > 20000 || value.ar.length > 20000) {
        invalid = field.label + ' is too long.'
        break
      }
    }
    for (const { key, label } of LIST_FIELDS) {
      if (invalid) break
      if (payload[key].length > 100 || payload[key].some((item) => !item.en || item.en.length > 20000 || item.ar.length > 20000)) {
        invalid = label + ': every item needs English content (maximum 100 items).'
      }
    }

    if (!invalid && !image && (draft.imageUrl.trim().length > 2048 || !validImageUrl(draft.imageUrl.trim())))
      invalid = 'Enter a valid image URL or public asset path.'
    if (invalid) {
      setErrorText(invalid)
      return
    }
    // Unchanged image URLs are omitted so the Cloudinary ID is retained.
    if (!image && draft.imageUrl.trim() !== savedImageUrl.current) payload.imageUrl = draft.imageUrl.trim()
    try {
      const updated = await updateContent({ data: payload, image }).unwrap()
      resetFromRecord(updated)
      toast.success(LABEL + ' updated successfully.')
    } catch (err) {
      const message = errorMessage(err, 'Unable to save content.')
      setErrorText(message)
      toast.error(message)
    }
  }

  if (isLoading) return <div className="p-3 text-muted">Loading content…</div>
  if (!data || isError) {
    return (
      <div className="p-3">
        <div role="alert" className="alert alert-danger">
          {errorMessage(error, 'Unable to load ' + LABEL.toLowerCase() + '.')}
          <button type="button" className="btn btn-sm btn-outline-danger ms-2" disabled={isFetching} onClick={() => void reload()}>
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-2 p-md-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h4 className="mb-1">{LABEL}</h4>
          <p className="text-muted mb-0">Update the homepage company description, features and image.</p>
        </div>
        <button type="button" className="btn btn-outline-secondary" disabled={saving || isFetching} onClick={() => void reload()}>
          {isFetching ? 'Refreshing…' : 'Reload saved content'}
        </button>
      </div>

      <form noValidate onSubmit={save}>
        <fieldset disabled={saving}>
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Content</h5>
            </div>
            <div className="card-body">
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
                          value={draft[field.key][code]}
                          maxLength={20000}
                          dir={dir}
                          lang={code}
                          onChange={(e) => setText(field.key, code, e.target.value)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-body">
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
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Image</h5>
            </div>
            <div className="card-body">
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
                  onChange={(e) => change((prev) => ({ ...prev, imageUrl: e.target.value }))}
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
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => {
                      clearFile()
                      markDirty()
                    }}>
                    Cancel upload
                  </button>
                )}
                {(image || draft.imageUrl) && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      clearFile()
                      change((prev) => ({ ...prev, imageUrl: '' }))
                    }}>
                    Remove image
                  </button>
                )}
              </div>
            </div>
          </div>
        </fieldset>
        {errorText && (
          <div role="alert" className="alert alert-danger">
            {errorText}
          </div>
        )}
        <div className="card">
          <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
            <span className="small text-muted">{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-light" disabled={saving || !dirty} onClick={() => void reload()}>
                Discard changes
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || !dirty}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
