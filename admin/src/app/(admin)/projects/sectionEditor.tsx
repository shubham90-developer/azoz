'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import { useGetProjectsSectionQuery, useUpdateProjectsSectionMutation } from '@/store/projectsApi'
import type { Localized, ProjectsSectionText } from '@/store/projectsApi'

import { LANGS, LField, emptyL } from '@/app/(admin)/services/serviceDraft'

const emptySection = (): ProjectsSectionText => ({
  label: emptyL(),
  heading: emptyL(),
  description: emptyL(),
  sideText: emptyL(),
  cardLabel: emptyL(),
  viewMoreLabel: emptyL(),
  viewMoreHref: '/projects',
})

const FIELDS: { key: Exclude<keyof ProjectsSectionText, 'viewMoreHref'>; label: string; rows?: number }[] = [
  { key: 'label', label: 'Small label (e.g. "Our Projects")' },
  { key: 'heading', label: 'Heading', rows: 2 },
  { key: 'description', label: 'Left paragraph', rows: 3 },
  { key: 'sideText', label: 'Right paragraph (next to the line)', rows: 3 },
  { key: 'cardLabel', label: 'Small text on every project tile (e.g. "Project")' },
  { key: 'viewMoreLabel', label: 'Home page button text (e.g. "View More")' },
]

/** Header text above the projects grid, on the Projects page and the home page. */
const SectionEditor = () => {
  const { data, isLoading, isError, refetch } = useGetProjectsSectionQuery()
  const [save, { isLoading: saving }] = useUpdateProjectsSectionMutation()

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<ProjectsSectionText>(emptySection)

  // fill the form whenever fresh data arrives
  useEffect(() => {
    if (!data) return
    const { label, heading, description, sideText, cardLabel, viewMoreLabel, viewMoreHref } = data
    setForm({ label, heading, description, sideText, cardLabel, viewMoreLabel, viewMoreHref })
  }, [data])

  const set = (key: keyof ProjectsSectionText, value: Localized | string) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    for (const { key, label } of FIELDS) {
      for (const { code, name } of LANGS) {
        if (!form[key][code].trim()) {
          toast.error(`${label} (${name}) is required`)
          return
        }
      }
    }
    if (!form.viewMoreHref.trim()) {
      toast.error('Button link is required')
      return
    }

    try {
      await save({ ...form, viewMoreHref: form.viewMoreHref.trim() }).unwrap()
      toast.success('Section text saved')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Unable to save section text')
    }
  }

  return (
    <div className="card mb-4">
      <button
        type="button"
        className="card-header bg-transparent border-0 d-flex justify-content-between align-items-center text-start w-100"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}>
        <div>
          <h5 className="mb-1">Section text</h5>
          <small className="text-muted">Heading and paragraphs above the projects grid (Projects page and home page).</small>
        </div>
        <span className="fs-5 text-muted">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="card-body border-top">
          {isLoading && <p className="text-muted mb-0">Loading...</p>}

          {!isLoading && isError && (
            <div>
              <p className="text-danger mb-2">Could not load the section text.</p>
              <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
                Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && (
            <form onSubmit={handleSubmit}>
              {FIELDS.map(({ key, label, rows }) => (
                <LField key={key} label={label} value={form[key]} rows={rows} disabled={saving} onChange={(v) => set(key, v)} />
              ))}

              <div className="mb-3" style={{ maxWidth: 360 }}>
                <label className="form-label small fw-semibold mb-1">Home page button link</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.viewMoreHref}
                  disabled={saving}
                  onChange={(e) => set('viewMoreHref', e.target.value)}
                />
              </div>

              <div className="d-flex justify-content-end">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save section text'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default SectionEditor
