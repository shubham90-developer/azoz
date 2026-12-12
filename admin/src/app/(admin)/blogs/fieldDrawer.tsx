'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import {
  useCreateDynamicFieldMutation,
  useUpdateDynamicFieldMutation,
  DYNAMIC_FIELD_TYPES,
  type DynamicField,
  type DynamicFieldInput,
  type DynamicFieldOption,
  type DynamicFieldType,
  type Localized,
} from '@/store/insightsApi'
import SideDrawer from './drawer'
import { FIELD_TYPE_LABELS, FILTERABLE_TYPES, LOCALIZABLE_TYPES, RANGE_TYPES, getErrorMessage } from './utils'

const FORM_ID = 'dynamic-field-form'
const MAX_OPTIONS = 100
const KEY_PATTERN = /^[a-z][a-zA-Z0-9]{1,39}$/
const OPTION_VALUE_PATTERN = /^[A-Za-z0-9_-]+$/
const HAS_OPTIONS: DynamicFieldType[] = ['select', 'multiselect']

type Draft = {
  key: string
  label: Localized
  helpText: Localized
  group: string
  type: DynamicFieldType
  required: boolean
  localized: boolean
  filterable: boolean
  options: DynamicFieldOption[]
  min: string
  max: string
  pattern: string
  active: boolean
  order: string
}

const emptyDraft = (): Draft => ({
  key: '',
  label: { en: '', ar: '' },
  helpText: { en: '', ar: '' },
  group: '',
  type: 'text',
  required: false,
  localized: false,
  filterable: false,
  options: [],
  min: '',
  max: '',
  pattern: '',
  active: true,
  order: '0',
})

const draftFrom = (f: DynamicField): Draft => ({
  key: f.key,
  label: { en: f.label.en, ar: f.label.ar },
  helpText: { en: f.helpText?.en ?? '', ar: f.helpText?.ar ?? '' },
  group: f.group ?? '',
  type: f.type,
  required: f.required,
  localized: f.localized,
  filterable: f.filterable,
  options: f.options.map((o) => ({ value: o.value, label: { ...o.label } })),
  min: f.min == null ? '' : String(f.min),
  max: f.max == null ? '' : String(f.max),
  pattern: f.pattern ?? '',
  active: f.active,
  order: String(f.order ?? 0),
})

// Checks the definition before sending it. The server repeats these checks.
const check = (d: Draft, isEdit: boolean): string | null => {
  if (!isEdit && !KEY_PATTERN.test(d.key.trim())) {
    return 'Key must be camelCase, 2 to 40 letters or digits, starting with a letter (e.g. shortDescription)'
  }
  if (!d.label.en.trim() || !d.label.ar.trim()) return 'Enter the label in English and Arabic'

  if (HAS_OPTIONS.includes(d.type)) {
    if (d.options.length === 0) return 'Add at least one option'
    const values = d.options.map((o) => o.value.trim())
    if (values.some((v) => !OPTION_VALUE_PATTERN.test(v))) return 'Option values may only use letters, digits, - and _'
    if (new Set(values).size !== values.length) return 'Option values must be unique'
    if (d.options.some((o) => !o.label.en.trim() || !o.label.ar.trim())) return 'Enter both labels for every option'
  }

  const min = d.min === '' ? null : Number(d.min)
  const max = d.max === '' ? null : Number(d.max)
  if ((min != null && Number.isNaN(min)) || (max != null && Number.isNaN(max))) return 'Min and max must be numbers'
  if (min != null && max != null && min > max) return 'Min cannot be greater than max'
  if (d.type !== 'number' && ((min ?? 0) < 0 || (max ?? 0) < 0)) return 'Limits cannot be negative'

  if (d.pattern.trim()) {
    try {
      new RegExp(d.pattern.trim())
    } catch {
      return 'The pattern is not a valid regular expression'
    }
  }
  return null
}

// Converts the draft into the body the API expects
const toPayload = (d: Draft, isEdit: boolean): DynamicFieldInput => {
  const hasOptions = HAS_OPTIONS.includes(d.type)
  const hasRange = RANGE_TYPES.includes(d.type)
  return {
    ...(isEdit ? {} : { key: d.key.trim() }),
    label: { en: d.label.en.trim(), ar: d.label.ar.trim() },
    helpText: { en: d.helpText.en.trim(), ar: d.helpText.ar.trim() },
    group: d.group.trim(),
    type: d.type,
    required: d.required,
    localized: LOCALIZABLE_TYPES.includes(d.type) && d.localized,
    filterable: FILTERABLE_TYPES.includes(d.type) && !d.localized && d.filterable,
    options: hasOptions ? d.options.map((o) => ({ value: o.value.trim(), label: { en: o.label.en.trim(), ar: o.label.ar.trim() } })) : [],
    min: hasRange && d.min !== '' ? Number(d.min) : null,
    max: hasRange && d.max !== '' ? Number(d.max) : null,
    pattern: d.type === 'text' ? d.pattern.trim() : '',
    active: d.active,
    order: Number(d.order) || 0,
  }
}

// Which range label to show for the current type
const rangeLabels = (type: DynamicFieldType) => {
  if (type === 'number') return ['Smallest value', 'Largest value']
  if (type === 'multiselect') return ['Fewest options to choose', 'Most options to choose']
  return ['Shortest length (characters)', 'Longest length (characters)']
}

type Props = {
  field: DynamicField | null // null = new field
  onClose: () => void
}

const FieldDrawer = ({ field, onClose }: Props) => {
  const isEdit = !!field
  const [draft, setDraft] = useState<Draft>(() => (field ? draftFrom(field) : emptyDraft()))
  const [create, creating] = useCreateDynamicFieldMutation()
  const [update, updating] = useUpdateDynamicFieldMutation()
  const busy = creating.isLoading || updating.isLoading

  const patch = (p: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...p }))

  // Changing the type keeps the flags valid for the new type
  const changeType = (type: DynamicFieldType) =>
    patch({
      type,
      localized: LOCALIZABLE_TYPES.includes(type) ? draft.localized : false,
      filterable: FILTERABLE_TYPES.includes(type) ? draft.filterable : false,
      options: HAS_OPTIONS.includes(type) ? draft.options : [],
      pattern: type === 'text' ? draft.pattern : '',
    })

  const updateOption = (i: number, change: (o: DynamicFieldOption) => DynamicFieldOption) =>
    setDraft((prev) => ({ ...prev, options: prev.options.map((o, j) => (j === i ? change(o) : o)) }))

  const addOption = () =>
    setDraft((prev) =>
      prev.options.length >= MAX_OPTIONS ? prev : { ...prev, options: [...prev.options, { value: '', label: { en: '', ar: '' } }] },
    )

  const removeOption = (i: number) => setDraft((prev) => ({ ...prev, options: prev.options.filter((_, j) => j !== i) }))

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = check(draft, isEdit)
    if (problem) return void toast.error(problem)

    const data = toPayload(draft, isEdit)
    try {
      if (field) await update({ id: field._id, data }).unwrap()
      else await create(data).unwrap()
      toast.success(isEdit ? 'Field saved' : 'Field added')
      onClose()
    } catch (error) {
      // e.g. 409 when a type change is attempted on a field that already has values
      toast.error(getErrorMessage(error))
    }
  }

  const canBeLocalized = LOCALIZABLE_TYPES.includes(draft.type)
  const canBeFiltered = FILTERABLE_TYPES.includes(draft.type) && !draft.localized
  const hasRange = RANGE_TYPES.includes(draft.type)
  const [minLabel, maxLabel] = rangeLabels(draft.type)

  return (
    <SideDrawer title={isEdit ? `Edit field: ${field?.label.en}` : 'Add field'} busy={busy} onClose={onClose} saveFormId={FORM_ID}>
      <form id={FORM_ID} onSubmit={submit} noValidate>
        {/* ----- identity ----- */}
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <label htmlFor="field-key" className="form-label">
              Key
            </label>
            <input
              id="field-key"
              className="form-control font-monospace"
              value={draft.key}
              disabled={isEdit}
              onChange={(e) => patch({ key: e.target.value })}
              placeholder="shortDescription"
            />
            <div className="form-text">{isEdit ? 'The key cannot change.' : 'Used by the API. Cannot change later.'}</div>
          </div>
          <div className="col-md-4">
            <label htmlFor="field-type" className="form-label">
              Type
            </label>
            <select id="field-type" className="form-select" value={draft.type} onChange={(e) => changeType(e.target.value as DynamicFieldType)}>
              {DYNAMIC_FIELD_TYPES.map((t) => (
                <option key={t} value={t}>
                  {FIELD_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
            {isEdit && <div className="form-text">Only changeable while no insight has a value for this field.</div>}
          </div>
          <div className="col-md-4">
            <label htmlFor="field-group" className="form-label">
              Form section
            </label>
            <input
              id="field-group"
              className="form-control"
              value={draft.group}
              onChange={(e) => patch({ group: e.target.value })}
              placeholder="Basics"
            />
          </div>
        </div>

        {/* ----- labels ----- */}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label htmlFor="field-label-en" className="form-label">
              Label (English)
            </label>
            <input
              id="field-label-en"
              className="form-control"
              value={draft.label.en}
              onChange={(e) => patch({ label: { ...draft.label, en: e.target.value } })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="field-label-ar" className="form-label">
              Label (Arabic)
            </label>
            <input
              id="field-label-ar"
              className="form-control"
              dir="rtl"
              lang="ar"
              value={draft.label.ar}
              onChange={(e) => patch({ label: { ...draft.label, ar: e.target.value } })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="field-help-en" className="form-label">
              Help text (English, optional)
            </label>
            <input
              id="field-help-en"
              className="form-control"
              value={draft.helpText.en}
              onChange={(e) => patch({ helpText: { ...draft.helpText, en: e.target.value } })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="field-help-ar" className="form-label">
              Help text (Arabic, optional)
            </label>
            <input
              id="field-help-ar"
              className="form-control"
              dir="rtl"
              lang="ar"
              value={draft.helpText.ar}
              onChange={(e) => patch({ helpText: { ...draft.helpText, ar: e.target.value } })}
            />
          </div>
        </div>

        {/* ----- rules and flags ----- */}
        <fieldset className="border rounded p-3 mb-3">
          <legend className="h6 text-uppercase text-muted fw-semibold px-1">Rules</legend>
          <div className="d-flex flex-wrap gap-4 mb-3">
            <div className="form-check">
              <input
                id="field-required"
                className="form-check-input"
                type="checkbox"
                checked={draft.required}
                onChange={(e) => patch({ required: e.target.checked })}
              />
              <label htmlFor="field-required" className="form-check-label">
                Required
              </label>
            </div>
            <div className="form-check">
              <input
                id="field-localized"
                className="form-check-input"
                type="checkbox"
                checked={canBeLocalized && draft.localized}
                disabled={!canBeLocalized}
                onChange={(e) => patch({ localized: e.target.checked, filterable: false })}
              />
              <label htmlFor="field-localized" className="form-check-label">
                Separate English and Arabic values
              </label>
            </div>
            <div className="form-check">
              <input
                id="field-filterable"
                className="form-check-input"
                type="checkbox"
                checked={canBeFiltered && draft.filterable}
                disabled={!canBeFiltered}
                onChange={(e) => patch({ filterable: e.target.checked })}
              />
              <label htmlFor="field-filterable" className="form-check-label">
                Can filter and sort by this field
              </label>
            </div>
            <div className="form-check form-switch">
              <input
                id="field-active"
                className="form-check-input"
                type="checkbox"
                checked={draft.active}
                onChange={(e) => patch({ active: e.target.checked })}
              />
              <label htmlFor="field-active" className="form-check-label">
                Active (shown in forms and on the website)
              </label>
            </div>
          </div>

          {hasRange && (
            <div className="row g-3">
              <div className="col-md-3">
                <label htmlFor="field-min" className="form-label">
                  {minLabel}
                </label>
                <input id="field-min" type="number" className="form-control" value={draft.min} onChange={(e) => patch({ min: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label htmlFor="field-max" className="form-label">
                  {maxLabel}
                </label>
                <input id="field-max" type="number" className="form-control" value={draft.max} onChange={(e) => patch({ max: e.target.value })} />
              </div>
            </div>
          )}

          {draft.type === 'text' && (
            <div className="mt-3">
              <label htmlFor="field-pattern" className="form-label">
                Pattern (regular expression, optional)
              </label>
              <input
                id="field-pattern"
                className="form-control font-monospace"
                value={draft.pattern}
                onChange={(e) => patch({ pattern: e.target.value })}
                placeholder="^[A-Z]{3}$"
              />
            </div>
          )}

          <div className="row g-3 mt-1">
            <div className="col-md-3">
              <label htmlFor="field-order" className="form-label">
                Order
              </label>
              <input
                id="field-order"
                type="number"
                min={0}
                className="form-control"
                value={draft.order}
                onChange={(e) => patch({ order: e.target.value })}
              />
            </div>
          </div>
        </fieldset>

        {/* ----- options (select / multiselect) ----- */}
        {HAS_OPTIONS.includes(draft.type) && (
          <fieldset className="border rounded p-3">
            <legend className="h6 text-uppercase text-muted fw-semibold px-1">Options</legend>
            {draft.options.length === 0 && <p className="text-muted small">No options yet.</p>}
            {draft.options.map((o, i) => (
              <div className="row g-2 align-items-end mb-2" key={i}>
                <div className="col-md-3">
                  <label className="form-label small text-muted mb-1" htmlFor={`opt-${i}-value`}>
                    Value (stored)
                  </label>
                  <input
                    id={`opt-${i}-value`}
                    className="form-control form-control-sm font-monospace"
                    value={o.value}
                    onChange={(e) => updateOption(i, (o) => ({ ...o, value: e.target.value }))}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small text-muted mb-1" htmlFor={`opt-${i}-en`}>
                    English label
                  </label>
                  <input
                    id={`opt-${i}-en`}
                    className="form-control form-control-sm"
                    value={o.label.en}
                    onChange={(e) => updateOption(i, (o) => ({ ...o, label: { ...o.label, en: e.target.value } }))}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small text-muted mb-1" htmlFor={`opt-${i}-ar`}>
                    Arabic label
                  </label>
                  <input
                    id={`opt-${i}-ar`}
                    className="form-control form-control-sm"
                    dir="rtl"
                    lang="ar"
                    value={o.label.ar}
                    onChange={(e) => updateOption(i, (o) => ({ ...o, label: { ...o.label, ar: e.target.value } }))}
                  />
                </div>
                <div className="col-md-1 text-end">
                  <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeOption(i)} aria-label="Remove option">
                    ×
                  </button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-sm btn-soft-primary mt-1" onClick={addOption} disabled={draft.options.length >= MAX_OPTIONS}>
              Add option
            </button>
          </fieldset>
        )}
      </form>
    </SideDrawer>
  )
}

export default FieldDrawer
