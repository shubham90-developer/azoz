'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  useGetTermsAndConditionsContentQuery,
  useUpdateTermsAndConditionsContentMutation,
  type TermsAndConditionsContent,
  type TermsAndConditionsContentText,
  type TermsAndConditionsLocalized,
} from '@/store/termsAndConditionsContentApi'

type Localized = TermsAndConditionsLocalized
type Lang = 'en' | 'ar'
const LABEL = 'Terms & Conditions'
const LANGS = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
] as const
const TEXT_FIELDS = [{ key: 'description', label: 'Introduction', required: false, rows: 5 }] as const
type TextKey = (typeof TEXT_FIELDS)[number]['key']

type Draft = TermsAndConditionsContentText

const blank = (): Localized => ({ en: '', ar: '' })
const trim = (value?: Localized): Localized => ({ en: value?.en?.trim() ?? '', ar: value?.ar?.trim() ?? '' })
const initialDraft = (): Draft => ({
  description: blank(),
  lastUpdated: '',
  sections: [],
})
const fromRecord = (item: TermsAndConditionsContent): Draft => ({
  description: trim(item.description),
  lastUpdated: item.lastUpdated ?? '',
  sections: (item.sections ?? []).map((section) => ({ id: section.id, title: trim(section.title), text: trim(section.text) })),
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

const validDate = (value: string) => {
  if (!value) return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}
const validSectionId = (id: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && id.length <= 120

export default function TermsAndConditionsAdminPage() {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetTermsAndConditionsContentQuery()
  const [updateContent, { isLoading: saving }] = useUpdateTermsAndConditionsContentMutation()
  const [draft, setDraft] = useState<Draft>(initialDraft)
  const [dirty, setDirty] = useState(false)
  const [errorText, setErrorText] = useState('')
  const dirtyRef = useRef(false)

  // Background refreshes must never overwrite unsaved edits.
  useEffect(() => {
    if (data && !dirtyRef.current) {
      setDraft(fromRecord(data))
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

  const addSection = () =>
    change((prev) => {
      const ids = new Set(prev.sections.map((section) => section.id))
      let next = prev.sections.length + 1
      while (ids.has('section-' + next)) next++
      return { ...prev, sections: [...prev.sections, { id: 'section-' + next, title: blank(), text: blank() }] }
    })
  const changeSectionId = (index: number, id: string) =>
    change((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) => (i === index ? { ...section, id } : section)),
    }))
  const changeSectionText = (index: number, key: 'title' | 'text', lang: Lang, value: string) =>
    change((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) => (i === index ? { ...section, [key]: { ...section[key], [lang]: value } } : section)),
    }))
  const removeSection = (index: number) =>
    change((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }))
  const moveSection = (index: number, delta: number) =>
    change((prev) => {
      const sections = [...prev.sections]
      const to = index + delta
      if (to < 0 || to >= sections.length) return prev
      ;[sections[index], sections[to]] = [sections[to], sections[index]]
      return { ...prev, sections }
    })

  const resetFromRecord = (record: TermsAndConditionsContent) => {
    dirtyRef.current = false
    setDirty(false)
    setDraft(fromRecord(record))
    setErrorText('')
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
    const payload: TermsAndConditionsContentText = {
      description: trim(draft.description),
      lastUpdated: draft.lastUpdated.trim(),
      sections: draft.sections.map((section) => ({ id: section.id.trim().toLowerCase(), title: trim(section.title), text: trim(section.text) })),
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

    if (!invalid && !validDate(payload.lastUpdated)) invalid = 'Enter a valid last-updated date.'
    if (!invalid && payload.sections.length > 100) invalid = 'A maximum of 100 sections is allowed.'
    if (!invalid && new Set(payload.sections.map((section) => section.id)).size !== payload.sections.length) invalid = 'Section IDs must be unique.'
    if (!invalid) {
      for (const section of payload.sections) {
        if (!validSectionId(section.id)) {
          invalid = 'Each section needs a valid lowercase ID using letters, numbers and hyphens.'
          break
        }
        if (!section.title.en || !section.text.en) {
          invalid = 'Each section needs an English title and content.'
          break
        }
        if ([section.title, section.text].some((value) => value.en.length > 20000 || value.ar.length > 20000)) {
          invalid = 'Section title and content must be 20,000 characters or fewer.'
          break
        }
      }
    }

    if (invalid) {
      setErrorText(invalid)
      return
    }

    try {
      const updated = await updateContent({ data: payload }).unwrap()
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
          <p className="text-muted mb-0">Manage the approved terms, introduction, date and sections.</p>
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
              <div className="mb-3" style={{ maxWidth: 260 }}>
                <label htmlFor="policy-updated" className="form-label">
                  Last updated
                </label>
                <input
                  id="policy-updated"
                  className="form-control"
                  type="date"
                  value={draft.lastUpdated}
                  onChange={(e) => change((prev) => ({ ...prev, lastUpdated: e.target.value }))}
                />
              </div>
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
            <div className="card-header d-flex justify-content-between align-items-center gap-2">
              <h5 className="mb-0">Policy sections</h5>
              <button type="button" className="btn btn-sm btn-outline-primary" disabled={draft.sections.length >= 100} onClick={addSection}>
                + Add section
              </button>
            </div>
            <div className="card-body">
              {!draft.sections.length && <p className="text-muted mb-0">No sections yet. Add your approved policy content.</p>}
              {draft.sections.map((section, index) => (
                <div className="border rounded p-3 mb-3" key={index}>
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <span className="fw-semibold">Section {index + 1}</span>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        aria-label="Move section up"
                        disabled={index === 0}
                        onClick={() => moveSection(index, -1)}>
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        aria-label="Move section down"
                        disabled={index === draft.sections.length - 1}
                        onClick={() => moveSection(index, 1)}>
                        ↓
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeSection(index)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="mb-3" style={{ maxWidth: 400 }}>
                    <label htmlFor={'section-id-' + index} className="form-label">
                      Section ID *
                    </label>
                    <input
                      id={'section-id-' + index}
                      className="form-control"
                      value={section.id}
                      maxLength={120}
                      onChange={(e) => changeSectionId(index, e.target.value)}
                    />
                    <small className="text-muted">Unique anchor used for the section navigation link.</small>
                  </div>
                  {(['title', 'text'] as const).map((key) => (
                    <div key={key} className="row g-3 mb-3">
                      {LANGS.map(({ code, label, dir }) => (
                        <div className="col-md-6" key={code}>
                          <label className="form-label" htmlFor={'section-' + index + '-' + key + '-' + code}>
                            {key === 'title' ? 'Title' : 'Content'} ({label}){code === 'en' ? ' *' : ''}
                          </label>
                          {key === 'title' ? (
                            <input
                              id={'section-' + index + '-' + key + '-' + code}
                              className="form-control"
                              maxLength={20000}
                              value={section[key][code]}
                              lang={code}
                              dir={dir}
                              onChange={(e) => changeSectionText(index, key, code, e.target.value)}
                            />
                          ) : (
                            <textarea
                              id={'section-' + index + '-' + key + '-' + code}
                              className="form-control"
                              rows={6}
                              maxLength={20000}
                              value={section[key][code]}
                              lang={code}
                              dir={dir}
                              onChange={(e) => changeSectionText(index, key, code, e.target.value)}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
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
