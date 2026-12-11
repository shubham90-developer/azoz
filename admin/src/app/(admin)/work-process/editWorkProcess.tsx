'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useUpdateWorkProcessMutation, WORK_PROCESS_ICONS } from '@/store/workProcessApi'
import type { WorkProcess, WorkProcessStep, Localized } from '@/store/workProcessApi'

type LocalizedKey = 'label' | 'watermark' | 'title' | 'description' | 'stepLabel'
type Texts = Record<LocalizedKey, Localized>

const MAX_STEPS = 6

const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

const FIELDS: { key: LocalizedKey; label: string; multiline?: boolean }[] = [
  { key: 'label', label: 'Small heading (e.g. Work Process)' },
  { key: 'watermark', label: 'Large faded background word' },
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description', multiline: true },
  { key: 'stepLabel', label: 'Step word (e.g. Step)' },
]

const emptyLocalized = (): Localized => ({ en: '', ar: '' })
const emptyStep = (): WorkProcessStep => ({ icon: 'compass', title: emptyLocalized(), text: emptyLocalized() })

const toTexts = (d: WorkProcess): Texts => ({
  label: { ...d.label },
  watermark: { ...d.watermark },
  title: { ...d.title },
  description: { ...d.description },
  stepLabel: { ...d.stepLabel },
})

// Deep copy so editing the form never mutates the cached API data
const cloneSteps = (steps: WorkProcessStep[]): WorkProcessStep[] => steps.map((s) => ({ icon: s.icon, title: { ...s.title }, text: { ...s.text } }))

const isEmpty = (v: Localized) => !v.en.trim() || !v.ar.trim()
const trimLocalized = (v: Localized): Localized => ({ en: v.en.trim(), ar: v.ar.trim() })

const EditWorkProcessDrawer = ({ item }: { item: WorkProcess }) => {
  const [open, setOpen] = useState(false)
  const [updateWorkProcess, { isLoading }] = useUpdateWorkProcessMutation()

  const [texts, setTexts] = useState<Texts>(() => toTexts(item))
  const [steps, setSteps] = useState<WorkProcessStep[]>(() => cloneSteps(item.steps))
  const [showErrors, setShowErrors] = useState(false)

  // Always start from the latest saved values when the drawer opens
  const openDrawer = () => {
    setTexts(toTexts(item))
    setSteps(cloneSteps(item.steps))
    setShowErrors(false)
    setOpen(true)
  }

  const setLocalized = (key: LocalizedKey, code: 'en' | 'ar', value: string) => {
    setTexts((prev) => ({ ...prev, [key]: { ...prev[key], [code]: value } }))
  }

  const setStepText = (index: number, part: 'title' | 'text', code: 'en' | 'ar', value: string) => {
    setSteps((prev) => prev.map((s, i) => (i === index ? { ...s, [part]: { ...s[part], [code]: value } } : s)))
  }

  const setStepIcon = (index: number, icon: WorkProcessStep['icon']) => {
    setSteps((prev) => prev.map((s, i) => (i === index ? { ...s, icon } : s)))
  }

  const addStep = () => setSteps((prev) => (prev.length >= MAX_STEPS ? prev : [...prev, emptyStep()]))
  const removeStep = (index: number) => setSteps((prev) => prev.filter((_, i) => i !== index))

  const moveStep = (index: number, dir: -1 | 1) => {
    setSteps((prev) => {
      const target = index + dir
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setShowErrors(true)

    const missing = FIELDS.find((f) => isEmpty(texts[f.key]))
    if (missing) {
      toast.error(`Please fill in ${missing.label} for both languages`)
      return
    }

    if (steps.length === 0) {
      toast.error('Add at least one step')
      return
    }

    const badStep = steps.findIndex((s) => isEmpty(s.title) || isEmpty(s.text))
    if (badStep !== -1) {
      toast.error(`Please fill in the title and text of Step ${badStep + 1} for both languages`)
      return
    }

    try {
      await updateWorkProcess({
        label: trimLocalized(texts.label),
        watermark: trimLocalized(texts.watermark),
        title: trimLocalized(texts.title),
        description: trimLocalized(texts.description),
        stepLabel: trimLocalized(texts.stepLabel),
        steps: steps.map((s) => ({ icon: s.icon, title: trimLocalized(s.title), text: trimLocalized(s.text) })),
      }).unwrap()

      toast.success('Updated successfully')
      setOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // One English + Arabic input pair
  const renderPair = (id: string, value: Localized, onChange: (code: 'en' | 'ar', v: string) => void, multiline = false) => (
    <div className="row g-2">
      {LANGS.map(({ code, name, dir }) => {
        const inputId = `${id}-${code}`
        const invalid = showErrors && !value[code].trim()
        const common = {
          id: inputId,
          value: value[code],
          dir,
          lang: code,
          disabled: isLoading,
          className: `form-control form-control-sm ${invalid ? 'is-invalid' : ''}`,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(code, e.target.value),
        }

        return (
          <div className="col-6" key={code}>
            <label htmlFor={inputId} className="form-label small text-muted mb-1">
              {name}
            </label>
            {multiline ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
          </div>
        )
      })}
    </div>
  )

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit work process">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* DRAWER */}
      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg"
        style={{
          width: '560px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Edit Work Process</h5>
          <button
            type="button"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={() => setOpen(false)}
            aria-label="Close drawer">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="p-3">
            {/* SECTION TEXT */}
            {FIELDS.map((f) => (
              <div key={f.key} className="mb-3">
                <div className="small fw-semibold mb-1">{f.label}</div>
                {renderPair(`workProcess-${f.key}`, texts[f.key], (code, v) => setLocalized(f.key, code, v), f.multiline)}
              </div>
            ))}

            {/* STEPS */}
            <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
              <h6 className="fw-bold text-uppercase text-muted small mb-0">Steps</h6>
              <button type="button" className="btn btn-sm btn-soft-primary" onClick={addStep} disabled={isLoading || steps.length >= MAX_STEPS}>
                + Add step
              </button>
            </div>

            {steps.length === 0 && <div className="small text-muted mb-2">No steps yet. Add at least one.</div>}

            {steps.map((s, i) => (
              <div key={i} className="border rounded p-2 mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
                  <div className="small fw-semibold">Step {String(i + 1).padStart(2, '0')}</div>
                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-light"
                      onClick={() => moveStep(i, -1)}
                      disabled={isLoading || i === 0}
                      aria-label="Move step up">
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-light"
                      onClick={() => moveStep(i, 1)}
                      disabled={isLoading || i === steps.length - 1}
                      aria-label="Move step down">
                      ↓
                    </button>
                    <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeStep(i)} disabled={isLoading}>
                      Remove
                    </button>
                  </div>
                </div>

                <label htmlFor={`workProcess-step${i}-icon`} className="form-label small text-muted mb-1">
                  Icon
                </label>
                <select
                  id={`workProcess-step${i}-icon`}
                  className="form-select form-select-sm mb-2"
                  value={s.icon}
                  onChange={(e) => setStepIcon(i, e.target.value as WorkProcessStep['icon'])}
                  disabled={isLoading}>
                  {WORK_PROCESS_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>

                <div className="small text-muted mb-1">Title</div>
                {renderPair(`workProcess-step${i}-title`, s.title, (code, v) => setStepText(i, 'title', code, v))}

                <div className="small text-muted mt-2 mb-1">Text</div>
                {renderPair(`workProcess-step${i}-text`, s.text, (code, v) => setStepText(i, 'text', code, v), true)}
              </div>
            ))}
          </div>

          {/* FOOTER */}
          <div className="p-3 border-top d-flex gap-2">
            <button type="button" className="btn btn-light w-100" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isLoading}>
              <IconifyIcon icon="solar:diskette-broken" />
              {isLoading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default EditWorkProcessDrawer
