/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useEffect, useMemo, useState } from 'react'
import type { DynamicField, DynamicFiles, DynamicImage, DynamicInsight } from '@/store/insightsApi'
import { isBlankValue, toDateInput } from './utils'

type LangCode = 'en' | 'ar'
const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr', suffix: 'En' },
  { code: 'ar', name: 'Arabic', dir: 'rtl', suffix: 'Ar' },
] as const

export type FormResult = {
  data: Record<string, unknown> // text values (no images, no blanks)
  files: DynamicFiles // image files, named <key>En / <key>Ar
  clear: string[] // fields that had a value and are now empty (and removed images)
}

type Values = Record<string, any>
type Errors = Record<string, string>

type Props = {
  id: string // id of the <form>; the drawer's save button points here with form={id}
  fields: DynamicField[] // active fields, already in display order
  record?: DynamicInsight | null // set when editing
  onSubmit: (result: FormResult) => void
}

const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))

// Form state from the saved record (or empty values for a new one)
const initialValues = (fields: DynamicField[], record?: DynamicInsight | null): Values => {
  const out: Values = {}
  for (const f of fields) {
    if (f.type === 'image') continue
    const current = record?.[f.key]
    const pair = (current && typeof current === 'object' ? current : {}) as { en?: unknown; ar?: unknown }

    switch (f.type) {
      case 'text':
      case 'textarea':
        out[f.key] = f.localized ? { en: str(pair.en), ar: str(pair.ar) } : str(current)
        break
      case 'number':
        out[f.key] = current == null ? '' : String(current)
        break
      case 'boolean':
        out[f.key] = Boolean(current)
        break
      case 'date':
        out[f.key] = toDateInput(current)
        break
      case 'multiselect':
        out[f.key] = Array.isArray(current) ? [...current] : []
        break
      default: // select, url, email
        out[f.key] = str(current)
    }
  }
  return out
}

// Client-side checks that mirror the backend rules. The server stays the authority.
const validate = (fields: DynamicField[], values: Values, files: DynamicFiles, removed: Set<string>, record?: DynamicInsight | null): Errors => {
  const errors: Errors = {}

  for (const f of fields) {
    if (f.type === 'image') {
      const media = record?.[f.key] as DynamicImage | undefined
      const hasEn = !!files[`${f.key}En`] || (!removed.has(f.key) && !!media?.en?.length)
      if (f.required && !hasEn) errors[f.key] = 'Add an English image'
      continue
    }

    const v = values[f.key]
    const blank = isBlankValue(f, v)

    if (blank) {
      if (f.required) errors[f.key] = 'Required'
      continue
    }
    if (f.required && f.localized && (!v.en?.trim() || !v.ar?.trim())) {
      errors[f.key] = 'Fill in both English and Arabic'
      continue
    }

    if (f.type === 'number') {
      const n = Number(v)
      if (!Number.isFinite(n)) errors[f.key] = 'Must be a number'
      else if (f.min != null && n < f.min) errors[f.key] = `At least ${f.min}`
      else if (f.max != null && n > f.max) errors[f.key] = `At most ${f.max}`
      continue
    }

    if (f.type === 'text' || f.type === 'textarea') {
      const texts: string[] = f.localized ? [v.en ?? '', v.ar ?? ''] : [v]
      for (const raw of texts) {
        const t = raw.trim()
        if (!t) continue
        if (f.min != null && t.length < f.min) errors[f.key] = `At least ${f.min} characters`
        else if (f.max != null && t.length > f.max) errors[f.key] = `At most ${f.max} characters`
        else if (f.pattern) {
          try {
            if (!new RegExp(f.pattern).test(t)) errors[f.key] = 'Wrong format'
          } catch {
            /* invalid pattern is rejected by the server when the field is saved */
          }
        }
        if (errors[f.key]) break
      }
      continue
    }

    if (f.type === 'url') {
      try {
        const u = new URL(String(v))
        if (u.protocol !== 'http:' && u.protocol !== 'https:') errors[f.key] = 'Use an http or https link'
      } catch {
        errors[f.key] = 'Enter a full link, e.g. https://example.com'
      }
      continue
    }

    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) {
      errors[f.key] = 'Enter a valid email'
      continue
    }

    if (f.type === 'multiselect') {
      const count = (v as string[]).length
      if (f.min != null && count < f.min) errors[f.key] = `Choose at least ${f.min}`
      else if (f.max != null && count > f.max) errors[f.key] = `Choose at most ${f.max}`
    }
  }

  return errors
}

// Converts form values into the request payload
const buildResult = (
  fields: DynamicField[],
  values: Values,
  files: DynamicFiles,
  removed: Set<string>,
  record?: DynamicInsight | null,
): FormResult => {
  const data: Record<string, unknown> = {}
  const clear: string[] = []

  for (const f of fields) {
    if (f.type === 'image') {
      if (removed.has(f.key)) clear.push(f.key)
      continue
    }

    const v = values[f.key]
    const wasSet = !!record && !isBlankValue(f, record[f.key])

    if (isBlankValue(f, v)) {
      if (wasSet) clear.push(f.key) // emptied on an existing record
      continue
    }

    switch (f.type) {
      case 'text':
      case 'textarea':
        data[f.key] = f.localized ? { en: v.en.trim(), ar: v.ar.trim() } : v.trim()
        break
      case 'number':
        data[f.key] = Number(v)
        break
      case 'url':
      case 'email':
      case 'select':
      case 'date':
        data[f.key] = String(v).trim()
        break
      default: // boolean, multiselect
        data[f.key] = v
    }
  }

  return { data, files, clear }
}

// Groups fields by their `group` (fields without one go to "General")
const groupFields = (fields: DynamicField[]) => {
  const groups = new Map<string, DynamicField[]>()
  for (const f of fields) {
    const name = f.group?.trim() || 'General'
    groups.set(name, [...(groups.get(name) ?? []), f])
  }
  return groups
}

/* ---------- one image preview (object URL for a chosen file, else the saved image) ---------- */

const ImagePreview = ({ file, src }: { file?: File; src?: string }) => {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    if (!file) {
      setUrl(undefined)
      return
    }
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  const shown = url ?? src
  return shown ? (
    <img src={shown} alt="" style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 6 }} />
  ) : (
    <div className="small text-muted">No image</div>
  )
}

/* ---------- one text box (single line or multi line) ---------- */

type TextBoxProps = {
  id: string
  className: string
  value: string
  multiline: boolean
  placeholder?: string
  dir?: 'ltr' | 'rtl'
  lang?: LangCode
  onChange: (value: string) => void
}

const TextBox = ({ id, className, value, multiline, placeholder, dir, lang, onChange }: TextBoxProps) =>
  multiline ? (
    <textarea
      id={id}
      className={className}
      rows={3}
      value={value}
      placeholder={placeholder}
      dir={dir}
      lang={lang}
      onChange={(e) => onChange(e.target.value)}
    />
  ) : (
    <input
      id={id}
      className={className}
      type="text"
      value={value}
      placeholder={placeholder}
      dir={dir}
      lang={lang}
      onChange={(e) => onChange(e.target.value)}
    />
  )

/* ---------- one field ---------- */

type ControlProps = {
  field: DynamicField
  formId: string
  value: any
  error?: string
  record?: DynamicInsight | null
  files: DynamicFiles
  removed: boolean
  onChange: (value: any) => void
  onFile: (key: string, file?: File) => void
  onToggleRemove: () => void
}

const FieldControl = ({ field: f, formId, value, error, record, files, removed, onChange, onFile, onToggleRemove }: ControlProps) => {
  const inputId = `${formId}-${f.key}-input`
  const invalid = error ? ' is-invalid' : ''
  const media = record?.[f.key] as DynamicImage | undefined

  const label = (
    <label htmlFor={inputId} className="form-label mb-1">
      {f.label.en}
      {f.required && <span className="text-danger ms-1">*</span>}
      {f.label.ar && (
        <span className="text-muted small ms-2" dir="rtl" lang="ar">
          {f.label.ar}
        </span>
      )}
    </label>
  )

  let control: React.ReactNode

  if (f.type === 'boolean') {
    return (
      <div id={`${formId}-${f.key}`} className="mb-3">
        <div className="form-check form-switch">
          <input id={inputId} className="form-check-input" type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <label htmlFor={inputId} className="form-check-label">
            {f.label.en}
            {f.label.ar && (
              <span className="text-muted small ms-2" dir="rtl" lang="ar">
                {f.label.ar}
              </span>
            )}
          </label>
        </div>
        {f.helpText?.en && <div className="form-text">{f.helpText.en}</div>}
      </div>
    )
  }

  if (f.type === 'image') {
    const hasSaved = !removed && !!media?.en?.length
    const hasAny = hasSaved || !!files[`${f.key}En`] || !!files[`${f.key}Ar`] || !!media?.ar?.length
    control = (
      <div className="row g-3">
        {LANGS.map((l) => {
          const fileKey = `${f.key}${l.suffix}`
          const savedUrl = !removed ? media?.[l.code]?.[0]?.url : undefined
          return (
            <div className="col-md-6" key={l.code}>
              <div className="small text-muted mb-1">
                {l.name}
                {l.code === 'en' && f.required && <span className="text-danger ms-1">*</span>}
              </div>
              <div className="mb-2">
                <ImagePreview file={files[fileKey]} src={savedUrl} />
              </div>
              <input
                id={`${inputId}-${l.code}`}
                type="file"
                accept="image/*"
                className={`form-control form-control-sm${invalid}`}
                onChange={(e) => onFile(fileKey, e.target.files?.[0])}
              />
            </div>
          )
        })}
        {(hasAny || removed) && (
          <div className="col-12">
            <button type="button" className={`btn btn-sm ${removed ? 'btn-soft-secondary' : 'btn-soft-danger'}`} onClick={onToggleRemove}>
              {removed ? 'Keep saved images' : 'Remove images on save'}
            </button>
          </div>
        )}
      </div>
    )
  } else if (f.type === 'text' || f.type === 'textarea') {
    const multiline = f.type === 'textarea'
    if (f.localized) {
      control = (
        <div className="row g-2">
          {LANGS.map((l) => (
            <div className="col-md-6" key={l.code}>
              <div className="small text-muted mb-1">{l.name}</div>
              <TextBox
                id={`${inputId}-${l.code}`}
                className={`form-control${invalid}`}
                value={value?.[l.code] ?? ''}
                multiline={multiline}
                dir={l.dir}
                lang={l.code}
                onChange={(text) => onChange({ ...value, [l.code]: text })}
              />
            </div>
          ))}
        </div>
      )
    } else {
      control = (
        <TextBox
          id={inputId}
          className={`form-control${invalid}`}
          value={value ?? ''}
          multiline={multiline}
          placeholder={f.placeholder?.en || undefined}
          onChange={onChange}
        />
      )
    }
  } else if (f.type === 'number') {
    control = (
      <input
        id={inputId}
        type="number"
        step="any"
        className={`form-control${invalid}`}
        min={f.min ?? undefined}
        max={f.max ?? undefined}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  } else if (f.type === 'date') {
    control = <input id={inputId} type="date" className={`form-control${invalid}`} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  } else if (f.type === 'url' || f.type === 'email') {
    control = (
      <input
        id={inputId}
        type={f.type}
        className={`form-control${invalid}`}
        placeholder={f.type === 'url' ? 'https://' : undefined}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  } else if (f.type === 'select') {
    control = (
      <select id={inputId} className={`form-select${invalid}`} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {f.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label.en}
          </option>
        ))}
      </select>
    )
  } else if (f.type === 'multiselect') {
    const picked: string[] = Array.isArray(value) ? value : []
    control = (
      <div className="d-flex flex-wrap gap-3">
        {f.options.map((o) => {
          const checked = picked.includes(o.value)
          const optionId = `${inputId}-${o.value}`
          return (
            <div className="form-check" key={o.value}>
              <input
                id={optionId}
                className="form-check-input"
                type="checkbox"
                checked={checked}
                onChange={() => onChange(checked ? picked.filter((x) => x !== o.value) : [...picked, o.value])}
              />
              <label htmlFor={optionId} className="form-check-label">
                {o.label.en}
              </label>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div id={`${formId}-${f.key}`} className="mb-3">
      {label}
      {control}
      {f.helpText?.en && <div className="form-text">{f.helpText.en}</div>}
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  )
}

/* ---------- the form ---------- */

const DynamicInsightForm = ({ id, fields, record, onSubmit }: Props) => {
  const [values, setValues] = useState<Values>(() => initialValues(fields, record))
  const [files, setFiles] = useState<DynamicFiles>({})
  const [removed, setRemoved] = useState<Set<string>>(() => new Set())
  const [errors, setErrors] = useState<Errors>({})

  const groups = useMemo(() => groupFields(fields), [fields])

  const setValue = (key: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const setFile = (key: string, file?: File) => {
    setFiles((prev) => ({ ...prev, [key]: file }))
    setRemoved((prev) => {
      // choosing a new image brings the field back into play
      const base = key.replace(/(En|Ar)$/, '')
      if (!prev.has(base)) return prev
      const next = new Set(prev)
      next.delete(base)
      return next
    })
  }

  const toggleRemove = (key: string) => {
    setRemoved((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
    // removing discards files chosen but not yet saved
    setFiles((prev) => {
      const next = { ...prev }
      delete next[`${key}En`]
      delete next[`${key}Ar`]
      return next
    })
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validate(fields, values, files, removed, record)
    setErrors(found)

    const first = fields.find((f) => found[f.key])
    if (first) {
      document.getElementById(`${id}-${first.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    onSubmit(buildResult(fields, values, files, removed, record))
  }

  return (
    <form id={id} onSubmit={handleSubmit} noValidate>
      {Array.from(groups.entries()).map(([group, list]) => (
        <fieldset key={group} className="mb-4">
          <legend className="h6 text-uppercase text-muted fw-semibold mb-3">{group}</legend>
          {list.map((f) => (
            <FieldControl
              key={f.key}
              field={f}
              formId={id}
              value={values[f.key]}
              error={errors[f.key]}
              record={record}
              files={files}
              removed={removed.has(f.key)}
              onChange={(v) => setValue(f.key, v)}
              onFile={setFile}
              onToggleRemove={() => toggleRemove(f.key)}
            />
          ))}
        </fieldset>
      ))}
      {fields.length === 0 && <p className="text-muted">No fields yet. Add fields in the Fields tab first.</p>}
    </form>
  )
}

export default DynamicInsightForm
