'use client'

import React from 'react'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { SERVICE_ICONS } from '@/store/servicesApi'
import type { ServiceIcon } from '@/store/servicesApi'
import type { Localized } from '@/store/bannerApi'

import MediaPicker from './mediaPicker'
import { emptyL } from './serviceDraft'

export const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

export type Lang = 'en' | 'ar'

export const fileSuffix = (code: Lang) => (code === 'en' ? 'En' : 'Ar')

/* -------------------------------------------------------------------------- */
/*  Section card                                                              */
/* -------------------------------------------------------------------------- */

export const Section = ({
  title,
  hint,
  children,
  actions,
}: {
  title: string
  hint?: string
  children: React.ReactNode
  actions?: React.ReactNode
}) => (
  <div className="card mb-3">
    <div className="card-header d-flex justify-content-between align-items-start gap-2">
      <div>
        <h6 className="fw-bold mb-0">{title}</h6>
        {hint && <small className="text-muted">{hint}</small>}
      </div>
      {actions}
    </div>
    <div className="card-body">{children}</div>
  </div>
)

/* -------------------------------------------------------------------------- */
/*  English + Arabic text field                                               */
/* -------------------------------------------------------------------------- */

type LocalizedFieldProps = {
  label: string
  value: Localized
  onChange: (value: Localized) => void
  rows?: number // > 1 renders a textarea
  required?: boolean
  disabled?: boolean
  placeholder?: string
}

export const LocalizedField = ({ label, value, onChange, rows = 1, required, disabled, placeholder }: LocalizedFieldProps) => (
  <div className="mb-3">
    <label className="form-label small fw-semibold">
      {label}
      {required && <span className="text-danger"> *</span>}
    </label>

    <div className="row g-2">
      {LANGS.map(({ code, name, dir }) => (
        <div className="col-12 col-md-6" key={code}>
          {rows > 1 ? (
            <textarea
              className="form-control"
              rows={rows}
              value={value[code]}
              placeholder={placeholder ? `${placeholder} (${name})` : name}
              dir={dir}
              lang={code}
              disabled={disabled}
              onChange={(e) => onChange({ ...value, [code]: e.target.value })}
            />
          ) : (
            <input
              type="text"
              className="form-control"
              value={value[code]}
              placeholder={placeholder ? `${placeholder} (${name})` : name}
              dir={dir}
              lang={code}
              disabled={disabled}
              onChange={(e) => onChange({ ...value, [code]: e.target.value })}
            />
          )}
        </div>
      ))}
    </div>
  </div>
)

/* -------------------------------------------------------------------------- */
/*  Simple list of English + Arabic rows (places, applications, features...)  */
/* -------------------------------------------------------------------------- */

type LocalizedListProps = {
  title: string
  items: Localized[]
  max?: number
  disabled?: boolean
  addLabel?: string
  rows?: number
  onChange: (items: Localized[]) => void
}

export const LocalizedListField = ({ title, items, max, disabled, addLabel = 'Add row', rows = 1, onChange }: LocalizedListProps) => (
  <div className="mb-3">
    <div className="d-flex justify-content-between align-items-center mb-2">
      <label className="form-label small fw-semibold mb-0">
        {title} ({items.length}
        {max ? `/${max}` : ''})
      </label>

      <button
        type="button"
        className="btn btn-sm btn-soft-primary d-inline-flex align-items-center gap-1"
        disabled={disabled || (max !== undefined && items.length >= max)}
        onClick={() => onChange([...items, emptyL()])}>
        <IconifyIcon icon="solar:add-circle-broken" />
        {addLabel}
      </button>
    </div>

    {items.length === 0 && <div className="small text-muted border rounded p-2">Nothing added yet.</div>}

    {items.map((item, index) => (
      <div className="d-flex gap-2 align-items-start mb-2" key={index}>
        <span className="small text-muted pt-2" style={{ width: 22 }}>
          {index + 1}.
        </span>

        <div className="row g-2 flex-grow-1">
          {LANGS.map(({ code, name, dir }) => (
            <div className="col-12 col-md-6" key={code}>
              {rows > 1 ? (
                <textarea
                  className="form-control form-control-sm"
                  rows={rows}
                  value={item[code]}
                  placeholder={name}
                  dir={dir}
                  lang={code}
                  disabled={disabled}
                  onChange={(e) => onChange(items.map((v, i) => (i === index ? { ...v, [code]: e.target.value } : v)))}
                />
              ) : (
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={item[code]}
                  placeholder={name}
                  dir={dir}
                  lang={code}
                  disabled={disabled}
                  onChange={(e) => onChange(items.map((v, i) => (i === index ? { ...v, [code]: e.target.value } : v)))}
                />
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-sm btn-soft-danger"
          disabled={disabled}
          aria-label={`Remove row ${index + 1}`}
          onClick={() => onChange(items.filter((_, i) => i !== index))}>
          <IconifyIcon icon="solar:trash-bin-trash-broken" />
        </button>
      </div>
    ))}
  </div>
)

/* -------------------------------------------------------------------------- */
/*  List of bigger items (systems, benefits, FAQ, testimonials...)            */
/* -------------------------------------------------------------------------- */

type ListEditorProps<T> = {
  title: string
  hint?: string
  items: T[]
  max?: number
  disabled?: boolean
  itemLabel: string
  /** false locks the move up/down buttons (e.g. while position-based uploads are pending) */
  canMove?: boolean
  makeItem: () => T
  onChange: (items: T[]) => void
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode
}

export function ListEditor<T>({ title, hint, items, max, disabled, itemLabel, canMove = true, makeItem, onChange, render }: ListEditorProps<T>) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return
    const next = [...items]
    const [row] = next.splice(from, 1)
    next.splice(to, 0, row)
    onChange(next)
  }

  return (
    <Section
      title={`${title} (${items.length}${max ? `/${max}` : ''})`}
      hint={hint}
      actions={
        <button
          type="button"
          className="btn btn-sm btn-soft-primary d-inline-flex align-items-center gap-1 text-nowrap"
          disabled={disabled || (max !== undefined && items.length >= max)}
          onClick={() => onChange([...items, makeItem()])}>
          <IconifyIcon icon="solar:add-circle-broken" />
          Add {itemLabel}
        </button>
      }>
      {items.length === 0 && <div className="small text-muted">No {itemLabel} added yet.</div>}

      {items.map((item, index) => (
        <div className="border rounded p-3 mb-3" key={index}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <strong className="small">
              {itemLabel} {index + 1}
            </strong>

            <div className="d-flex gap-1">
              <button
                type="button"
                className="btn btn-sm btn-light"
                disabled={disabled || !canMove || index === 0}
                aria-label="Move up"
                onClick={() => move(index, index - 1)}>
                <IconifyIcon icon="solar:alt-arrow-up-broken" />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light"
                disabled={disabled || !canMove || index === items.length - 1}
                aria-label="Move down"
                onClick={() => move(index, index + 1)}>
                <IconifyIcon icon="solar:alt-arrow-down-broken" />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-soft-danger"
                disabled={disabled}
                aria-label={`Remove ${itemLabel} ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}>
                <IconifyIcon icon="solar:trash-bin-trash-broken" />
              </button>
            </div>
          </div>

          {render(item, (patch) => onChange(items.map((v, i) => (i === index ? { ...v, ...patch } : v))), index)}
        </div>
      ))}
    </Section>
  )
}

/* -------------------------------------------------------------------------- */
/*  Icon select                                                               */
/* -------------------------------------------------------------------------- */

export const IconSelect = ({
  label = 'Icon',
  value,
  disabled,
  onChange,
}: {
  label?: string
  value: ServiceIcon
  disabled?: boolean
  onChange: (icon: ServiceIcon) => void
}) => (
  <div className="mb-3">
    <label className="form-label small fw-semibold">{label}</label>
    <select className="form-select" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as ServiceIcon)}>
      {SERVICE_ICONS.map((icon) => (
        <option key={icon} value={icon}>
          {icon}
        </option>
      ))}
    </select>
  </div>
)

/* -------------------------------------------------------------------------- */
/*  Plain text / number / switch                                              */
/* -------------------------------------------------------------------------- */

export const TextField = ({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  help,
  type = 'text',
  dir,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  help?: string
  type?: 'text' | 'number'
  dir?: 'ltr' | 'rtl'
}) => (
  <div className="mb-3">
    <label className="form-label small fw-semibold">{label}</label>
    <input
      type={type}
      className="form-control"
      value={value}
      placeholder={placeholder}
      dir={dir}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    />
    {help && <small className="text-muted">{help}</small>}
  </div>
)

export const SwitchField = ({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) => (
  <div className="form-check form-switch mb-3">
    <input
      className="form-check-input"
      type="checkbox"
      role="switch"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
    />
    <label className="form-check-label small fw-semibold">{label}</label>
  </div>
)

/* -------------------------------------------------------------------------- */
/*  File upload for one slot, both languages                                  */
/* -------------------------------------------------------------------------- */

export type FilesState = Record<string, File | undefined>

type MediaFieldProps = {
  label: string
  type?: 'image' | 'video'
  /** multer field name without the language suffix, e.g. "iconImg" or "detailImage" */
  field: string
  /** extra part after the language suffix, e.g. "_2" for detailImageEn_2 */
  indexSuffix?: string
  current?: { en?: { url: string }[]; ar?: { url: string }[] }
  files: FilesState
  setFile: (name: string, file?: File) => void
  disabled?: boolean
  pickerKey: string
}

export const MediaField = ({ label, type = 'image', field, indexSuffix = '', current, files, setFile, disabled, pickerKey }: MediaFieldProps) => (
  <div className="mb-3">
    <label className="form-label small fw-semibold">{label}</label>

    <div className="row g-3">
      {LANGS.map(({ code, name }) => {
        const fieldName = `${field}${fileSuffix(code)}${indexSuffix}`
        const pending = files[fieldName]

        return (
          <div className="col-12 col-md-6" key={code}>
            <MediaPicker
              label={name}
              type={type}
              current={current?.[code]}
              disabled={Boolean(disabled)}
              pickerKey={`${pickerKey}-${fieldName}`}
              onPick={(file) => setFile(fieldName, file)}
            />
            {pending && <small className="text-warning d-block mt-1 text-break">New file selected: {pending.name} (saved when you press Save)</small>}
          </div>
        )
      })}
    </div>
  </div>
)
