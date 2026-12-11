'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useUpdateHomeFaqMutation } from '@/store/homeFaqApi'
import type { HomeFaq, FaqCategory, FaqQuestion, Localized } from '@/store/homeFaqApi'

type LocalizedKey = 'label' | 'title' | 'description' | 'tabsLabel'
type VideoKey = 'introLabel' | 'caption' | 'playLabel'
type Lang = 'en' | 'ar'

const MAX_CATEGORIES = 12
const MAX_QUESTIONS = 50

const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

const TEXT_FIELDS: { key: LocalizedKey; label: string; multiline?: boolean }[] = [
  { key: 'label', label: 'Small heading (e.g. Frequently Asked Questions)' },
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description', multiline: true },
  { key: 'tabsLabel', label: 'Tabs label for screen readers' },
]

const VIDEO_FIELDS: { key: VideoKey; label: string }[] = [
  { key: 'introLabel', label: 'Label above the caption (e.g. Intro video)' },
  { key: 'caption', label: 'Caption' },
  { key: 'playLabel', label: 'Play button label for screen readers' },
]

const emptyLocalized = (): Localized => ({ en: '', ar: '' })
const emptyQuestion = (): FaqQuestion => ({ question: emptyLocalized(), answer: emptyLocalized(), isActive: true })
const emptyCategory = (): FaqCategory => ({ name: emptyLocalized(), isActive: true, questions: [emptyQuestion()] })

// Deep copy so editing the form never mutates the cached API data
const cloneCategories = (cats: FaqCategory[]): FaqCategory[] =>
  cats.map((c) => ({
    name: { ...c.name },
    isActive: c.isActive,
    questions: c.questions.map((x) => ({ question: { ...x.question }, answer: { ...x.answer }, isActive: x.isActive })),
  }))

const isEmpty = (v: Localized) => !v.en.trim() || !v.ar.trim()
const trimLocalized = (v: Localized): Localized => ({ en: v.en.trim(), ar: v.ar.trim() })

const move = <T,>(list: T[], index: number, dir: -1 | 1): T[] => {
  const target = index + dir
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

const EditHomeFaqDrawer = ({ item }: { item: HomeFaq }) => {
  const [open, setOpen] = useState(false)
  const [updateHomeFaq, { isLoading }] = useUpdateHomeFaqMutation()

  const [texts, setTexts] = useState<Record<LocalizedKey, Localized>>(() => pickTexts(item))
  const [videoTexts, setVideoTexts] = useState<Record<VideoKey, Localized>>(() => pickVideoTexts(item))
  const [videoIds, setVideoIds] = useState<Localized>(() => ({ ...item.video.youtubeId }))
  const [categories, setCategories] = useState<FaqCategory[]>(() => cloneCategories(item.categories))
  const [posters, setPosters] = useState<{ posterEn?: File; posterAr?: File }>({})
  const [fileKey, setFileKey] = useState(0) // remounts the file inputs on open to clear them
  const [showErrors, setShowErrors] = useState(false)

  // Always start from the latest saved values when the drawer opens
  const openDrawer = () => {
    setTexts(pickTexts(item))
    setVideoTexts(pickVideoTexts(item))
    setVideoIds({ ...item.video.youtubeId })
    setCategories(cloneCategories(item.categories))
    setPosters({})
    setShowErrors(false)
    setFileKey((k) => k + 1)
    setOpen(true)
  }

  /* ----- simple text ----- */
  const setText = (key: LocalizedKey, code: Lang, value: string) => setTexts((p) => ({ ...p, [key]: { ...p[key], [code]: value } }))
  const setVideoText = (key: VideoKey, code: Lang, value: string) => setVideoTexts((p) => ({ ...p, [key]: { ...p[key], [code]: value } }))

  const handlePoster = (field: 'posterEn' | 'posterAr', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && !file.type.startsWith('image/')) {
      toast.error('Only image files can be used as a poster')
      e.target.value = ''
      return
    }
    setPosters((p) => ({ ...p, [field]: file }))
  }

  /* ----- categories and questions ----- */
  const updateCategory = (ci: number, patch: Partial<FaqCategory>) => setCategories((prev) => prev.map((c, i) => (i === ci ? { ...c, ...patch } : c)))

  const setCategoryName = (ci: number, code: Lang, value: string) =>
    setCategories((prev) => prev.map((c, i) => (i === ci ? { ...c, name: { ...c.name, [code]: value } } : c)))

  const updateQuestion = (ci: number, qi: number, patch: Partial<FaqQuestion>) =>
    setCategories((prev) => prev.map((c, i) => (i === ci ? { ...c, questions: c.questions.map((x, j) => (j === qi ? { ...x, ...patch } : x)) } : c)))

  const setQuestionText = (ci: number, qi: number, part: 'question' | 'answer', code: Lang, value: string) =>
    setCategories((prev) =>
      prev.map((c, i) =>
        i === ci ? { ...c, questions: c.questions.map((x, j) => (j === qi ? { ...x, [part]: { ...x[part], [code]: value } } : x)) } : c,
      ),
    )

  const addCategory = () => setCategories((p) => (p.length >= MAX_CATEGORIES ? p : [...p, emptyCategory()]))
  const removeCategory = (ci: number) => setCategories((p) => p.filter((_, i) => i !== ci))

  const addQuestion = (ci: number) =>
    setCategories((p) =>
      p.map((c, i) => (i === ci && c.questions.length < MAX_QUESTIONS ? { ...c, questions: [...c.questions, emptyQuestion()] } : c)),
    )
  const removeQuestion = (ci: number, qi: number) =>
    setCategories((p) => p.map((c, i) => (i === ci ? { ...c, questions: c.questions.filter((_, j) => j !== qi) } : c)))

  /* ----- submit ----- */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setShowErrors(true)

    const missing = TEXT_FIELDS.find((f) => isEmpty(texts[f.key]))
    if (missing) return void toast.error(`Please fill in ${missing.label} for both languages`)

    const missingVideo = VIDEO_FIELDS.find((f) => isEmpty(videoTexts[f.key]))
    if (missingVideo) return void toast.error(`Please fill in ${missingVideo.label} for both languages`)

    if (!videoIds.en.trim() || !videoIds.ar.trim()) return void toast.error('Please add a YouTube link or id for both languages')

    for (let ci = 0; ci < categories.length; ci++) {
      const c = categories[ci]
      if (isEmpty(c.name)) return void toast.error(`Please fill in the name of Category ${ci + 1} for both languages`)
      for (let qi = 0; qi < c.questions.length; qi++) {
        const x = c.questions[qi]
        if (isEmpty(x.question) || isEmpty(x.answer)) {
          return void toast.error(`Please fill in the question and answer of Category ${ci + 1}, Question ${qi + 1} for both languages`)
        }
      }
    }

    try {
      await updateHomeFaq({
        data: {
          label: trimLocalized(texts.label),
          title: trimLocalized(texts.title),
          description: trimLocalized(texts.description),
          tabsLabel: trimLocalized(texts.tabsLabel),
          video: {
            youtubeId: trimLocalized(videoIds),
            introLabel: trimLocalized(videoTexts.introLabel),
            caption: trimLocalized(videoTexts.caption),
            playLabel: trimLocalized(videoTexts.playLabel),
          },
          categories: categories.map((c) => ({
            name: trimLocalized(c.name),
            isActive: c.isActive,
            questions: c.questions.map((x) => ({
              question: trimLocalized(x.question),
              answer: trimLocalized(x.answer),
              isActive: x.isActive,
            })),
          })),
        },
        files: posters,
      }).unwrap()

      toast.success('Updated successfully')
      setOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  /* ----- one English + Arabic input pair ----- */
  const renderPair = (id: string, value: Localized, onChange: (code: Lang, v: string) => void, multiline = false, ltrOnly = false) => (
    <div className="row g-2">
      {LANGS.map(({ code, name, dir }) => {
        const inputId = `${id}-${code}`
        const invalid = showErrors && !value[code].trim()
        const common = {
          id: inputId,
          value: value[code],
          dir: ltrOnly ? 'ltr' : dir,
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

  const iconBtn = 'btn btn-sm btn-light'

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit home FAQ">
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
          width: '620px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Edit Home FAQ</h5>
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
            <h6 className="fw-bold text-uppercase text-muted small mb-2">Section text</h6>
            {TEXT_FIELDS.map((f) => (
              <div key={f.key} className="mb-3">
                <div className="small fw-semibold mb-1">{f.label}</div>
                {renderPair(`homeFaq-${f.key}`, texts[f.key], (code, v) => setText(f.key, code, v), f.multiline)}
              </div>
            ))}

            {/* VIDEO */}
            <h6 className="fw-bold text-uppercase text-muted small mt-4 mb-2">Video</h6>

            <div className="mb-3">
              <div className="small fw-semibold mb-1">YouTube link or video id</div>
              {renderPair('homeFaq-youtube', videoIds, (code, v) => setVideoIds((p) => ({ ...p, [code]: v })), false, true)}
              <div className="form-text">
                Paste a normal YouTube link or the 11-character id. Use the same link for both languages if you only have one video.
              </div>
            </div>

            {VIDEO_FIELDS.map((f) => (
              <div key={f.key} className="mb-3">
                <div className="small fw-semibold mb-1">{f.label}</div>
                {renderPair(`homeFaq-video-${f.key}`, videoTexts[f.key], (code, v) => setVideoText(f.key, code, v))}
              </div>
            ))}

            <div className="row g-2 mb-4">
              {(
                [
                  { field: 'posterEn', name: 'English', saved: item.video.poster.en[0]?.url },
                  { field: 'posterAr', name: 'Arabic', saved: item.video.poster.ar[0]?.url },
                ] as const
              ).map(({ field, name, saved }) => (
                <div className="col-6" key={field}>
                  <label htmlFor={`homeFaq-${field}-${fileKey}`} className="form-label small text-muted mb-1">
                    {name} poster image
                  </label>
                  {saved && !posters[field] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={saved} alt="" className="d-block mb-1" style={{ width: 120, height: 70, objectFit: 'cover', borderRadius: 6 }} />
                  )}
                  <input
                    key={`${field}-${fileKey}`}
                    id={`homeFaq-${field}-${fileKey}`}
                    type="file"
                    accept="image/*"
                    className="form-control form-control-sm"
                    onChange={(e) => handlePoster(field, e)}
                    disabled={isLoading}
                  />
                  <div className="form-text">A new image replaces the saved one.</div>
                </div>
              ))}
            </div>

            {/* CATEGORIES */}
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="fw-bold text-uppercase text-muted small mb-0">Categories (tabs)</h6>
              <button
                type="button"
                className="btn btn-sm btn-soft-primary"
                onClick={addCategory}
                disabled={isLoading || categories.length >= MAX_CATEGORIES}>
                + Add category
              </button>
            </div>

            {categories.length === 0 && <div className="small text-muted mb-2">No categories yet</div>}

            {categories.map((c, ci) => (
              <div key={ci} className="border rounded p-2 mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                  <div className="small fw-semibold">Category {ci + 1}</div>
                  <div className="d-flex gap-1 align-items-center">
                    <div className="form-check form-switch mb-0 me-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`homeFaq-cat${ci}-active`}
                        checked={c.isActive}
                        onChange={(e) => updateCategory(ci, { isActive: e.target.checked })}
                        disabled={isLoading}
                      />
                      <label className="form-check-label small" htmlFor={`homeFaq-cat${ci}-active`}>
                        Visible
                      </label>
                    </div>
                    <button
                      type="button"
                      className={iconBtn}
                      onClick={() => setCategories((p) => move(p, ci, -1))}
                      disabled={isLoading || ci === 0}
                      aria-label="Move category up">
                      ↑
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      onClick={() => setCategories((p) => move(p, ci, 1))}
                      disabled={isLoading || ci === categories.length - 1}
                      aria-label="Move category down">
                      ↓
                    </button>
                    <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeCategory(ci)} disabled={isLoading}>
                      Remove
                    </button>
                  </div>
                </div>

                <div className="small text-muted mb-1">Tab name</div>
                {renderPair(`homeFaq-cat${ci}-name`, c.name, (code, v) => setCategoryName(ci, code, v))}

                {/* questions of this category */}
                <div className="d-flex justify-content-between align-items-center mt-3 mb-2">
                  <div className="small fw-semibold">Questions ({c.questions.length})</div>
                  <button
                    type="button"
                    className="btn btn-sm btn-soft-primary"
                    onClick={() => addQuestion(ci)}
                    disabled={isLoading || c.questions.length >= MAX_QUESTIONS}>
                    + Add question
                  </button>
                </div>

                {c.questions.map((x, qi) => (
                  <div key={qi} className="border rounded p-2 mb-2 bg-light">
                    <div className="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                      <div className="small text-muted">Question {qi + 1}</div>
                      <div className="d-flex gap-1 align-items-center">
                        <div className="form-check form-switch mb-0 me-2">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`homeFaq-cat${ci}-q${qi}-active`}
                            checked={x.isActive}
                            onChange={(e) => updateQuestion(ci, qi, { isActive: e.target.checked })}
                            disabled={isLoading}
                          />
                          <label className="form-check-label small" htmlFor={`homeFaq-cat${ci}-q${qi}-active`}>
                            Visible
                          </label>
                        </div>
                        <button
                          type="button"
                          className={iconBtn}
                          onClick={() => updateCategory(ci, { questions: move(c.questions, qi, -1) })}
                          disabled={isLoading || qi === 0}
                          aria-label="Move question up">
                          ↑
                        </button>
                        <button
                          type="button"
                          className={iconBtn}
                          onClick={() => updateCategory(ci, { questions: move(c.questions, qi, 1) })}
                          disabled={isLoading || qi === c.questions.length - 1}
                          aria-label="Move question down">
                          ↓
                        </button>
                        <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeQuestion(ci, qi)} disabled={isLoading}>
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="small text-muted mb-1">Question</div>
                    {renderPair(`homeFaq-cat${ci}-q${qi}-question`, x.question, (code, v) => setQuestionText(ci, qi, 'question', code, v))}

                    <div className="small text-muted mt-2 mb-1">Answer</div>
                    {renderPair(`homeFaq-cat${ci}-q${qi}-answer`, x.answer, (code, v) => setQuestionText(ci, qi, 'answer', code, v), true)}
                  </div>
                ))}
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

const pickTexts = (d: HomeFaq): Record<LocalizedKey, Localized> => ({
  label: { ...d.label },
  title: { ...d.title },
  description: { ...d.description },
  tabsLabel: { ...d.tabsLabel },
})

const pickVideoTexts = (d: HomeFaq): Record<VideoKey, Localized> => ({
  introLabel: { ...d.video.introLabel },
  caption: { ...d.video.caption },
  playLabel: { ...d.video.playLabel },
})

export default EditHomeFaqDrawer
