'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { MAX_TAB_IMAGES, useCreateProjectMutation, useUpdateProjectMutation } from '@/store/projectsApi'
import type {
  IProject,
  Lang,
  LangFile,
  LangFileList,
  Localized,
  LocalizedMedia,
  ProjectCta,
  ProjectFiles,
  ProjectLabels,
  ProjectSpec,
  ProjectText,
  ProjectTabText,
  SingleMediaKey,
} from '@/store/projectsApi'

import { ImageSlot, LANGS, LField, Repeater, emptyL } from '@/app/(admin)/services/serviceDraft'
import GalleryField from './galleryField'

/* -------------------------------------------------------------------------- */
/*  Draft types and helpers                                                   */
/* -------------------------------------------------------------------------- */

// One detail-page tab while editing: its text, saved images and new files
type TabDraft = ProjectTabText & {
  images: LocalizedMedia // saved gallery (empty for a new tab)
  files: LangFileList // new gallery files picked
}

type Draft = Omit<ProjectText, 'tabs'>
type Path = (string | number)[]

const DRAWER_TABS = [
  { id: 'general', label: 'General' },
  { id: 'tabs', label: 'Detail tabs' },
  { id: 'labels', label: 'Headings' },
  { id: 'cta', label: 'Quote banner' },
  { id: 'seo', label: 'SEO' },
] as const

type DrawerTab = (typeof DRAWER_TABS)[number]['id']

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value))
const getIn = (obj: any, path: Path) => path.reduce((acc, key) => acc?.[key], obj)
const setIn = <T,>(obj: T, path: Path, value: unknown): T => {
  if (!path.length) return value as T
  const [key, ...rest] = path
  const copy: any = Array.isArray(obj) ? [...obj] : { ...(obj as any) }
  copy[key] = setIn(copy[key], rest, value)
  return copy
}

const l = (en: string, ar: string): Localized => ({ en, ar })

// Same defaults as backend/modules/projects/defaults.ts
const DEFAULT_LABELS: ProjectLabels = {
  eyebrow: l('Project', 'مشروع'),
  overview: l('Overview', 'نظرة عامة'),
  features: l('Key features', 'الميزات الرئيسية'),
  specs: l('Technical specifications', 'المواصفات الفنية'),
  applications: l('Applications', 'التطبيقات'),
  otherProjects: l('Other Projects', 'مشاريع أخرى'),
}

const DEFAULT_CTA: ProjectCta = {
  badge: l('Free quote', 'عرض سعر مجاني'),
  heading: l('A safer, smarter tomorrow together.', 'معاً نحو غدٍ أكثر أماناً وذكاءً.'),
  text: l(
    'Talk to our team for a free site visit and quote anywhere in the UAE.',
    'تحدّث مع فريقنا للحصول على زيارة موقع مجانية وعرض سعر في أي مكان في الإمارات.',
  ),
  buttonLabel: l('Get a Free Quote', 'احصل على عرض سعر مجاني'),
  buttonHref: '/contact',
}

const emptyDraft = (order: number): Draft => ({
  slug: '',
  order,
  isActive: true,
  isFeatured: false,
  showOnHome: false,
  title: emptyL(),
  labels: clone(DEFAULT_LABELS),
  cta: clone(DEFAULT_CTA),
  seo: { metaTitle: emptyL(), metaDescription: emptyL() },
})

const emptyTab = (): TabDraft => ({
  label: emptyL(),
  overview: [emptyL()],
  features: [],
  specs: [],
  applications: [],
  images: { en: [], ar: [] },
  files: {},
})

const emptySpec = (): ProjectSpec => ({ label: emptyL(), value: emptyL() })

// Saved project -> editable draft (missing headings/banner fall back to the defaults)
const draftFromProject = (p: IProject): Draft => {
  const c = clone(p)
  return {
    slug: c.slug,
    order: c.order,
    isActive: c.isActive,
    isFeatured: Boolean(c.isFeatured),
    showOnHome: Boolean(c.showOnHome),
    title: c.title,
    labels: { ...clone(DEFAULT_LABELS), ...(c.labels ?? {}) },
    cta: { ...clone(DEFAULT_CTA), ...(c.cta ?? {}) },
    seo: c.seo ?? { metaTitle: emptyL(), metaDescription: emptyL() },
  }
}

const tabsFromProject = (p: IProject): TabDraft[] =>
  clone(p.tabs ?? []).map((t) => ({
    _id: t._id,
    label: t.label,
    overview: t.overview ?? [],
    features: t.features ?? [],
    specs: t.specs ?? [],
    applications: t.applications ?? [],
    images: t.images ?? { en: [], ar: [] },
    files: {},
  }))

/* -------------------------------------------------------------------------- */
/*  Validation: every English + Arabic value the backend requires             */
/* -------------------------------------------------------------------------- */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const LABEL_NAMES: Record<keyof ProjectLabels, string> = {
  eyebrow: 'Small text above the name',
  overview: 'Overview heading',
  features: 'Key features heading',
  specs: 'Specifications heading',
  applications: 'Applications heading',
  otherProjects: 'Other projects heading',
}

type Problem = { message: string; tab: DrawerTab }

const findProblem = (d: Draft, tabs: TabDraft[], removed: string[]): Problem | null => {
  if (!SLUG.test(d.slug.trim().toLowerCase())) {
    return { message: 'Slug may only contain lowercase letters, numbers and hyphens (e.g. office-glass-partitions)', tab: 'general' }
  }
  if (tabs.length === 0) return { message: 'Add at least one detail tab', tab: 'tabs' }
  if (!d.cta.buttonHref.trim()) return { message: 'Quote banner button link is required', tab: 'cta' }

  const pairs: [string, Localized, DrawerTab][] = [['Title', d.title, 'general']]

  tabs.forEach((t, i) => {
    const n = `Tab ${i + 1}`
    pairs.push([`${n} label`, t.label, 'tabs'])
    t.overview.forEach((v, j) => pairs.push([`${n} overview paragraph ${j + 1}`, v, 'tabs']))
    t.features.forEach((v, j) => pairs.push([`${n} feature ${j + 1}`, v, 'tabs']))
    t.specs.forEach((s, j) =>
      pairs.push([`${n} specification ${j + 1} name`, s.label, 'tabs'], [`${n} specification ${j + 1} value`, s.value, 'tabs']),
    )
    t.applications.forEach((v, j) => pairs.push([`${n} application ${j + 1}`, v, 'tabs']))
  })
  ;(Object.keys(LABEL_NAMES) as (keyof ProjectLabels)[]).forEach((k) => pairs.push([LABEL_NAMES[k], d.labels[k], 'labels']))
  pairs.push(
    ['Banner badge', d.cta.badge, 'cta'],
    ['Banner heading', d.cta.heading, 'cta'],
    ['Banner text', d.cta.text, 'cta'],
    ['Banner button label', d.cta.buttonLabel, 'cta'],
  )

  for (const [label, value, tab] of pairs) {
    for (const { code, name } of LANGS) {
      if (!value[code].trim()) return { message: `${label} (${name}) is required`, tab }
    }
  }

  // the website gallery needs at least one image per tab
  for (let i = 0; i < tabs.length; i++) {
    const t = tabs[i]
    const has = (lang: Lang) => (t.files[lang]?.length ?? 0) > 0 || t.images[lang].some((m) => !removed.includes(m.publicId))
    if (!has('en') && !has('ar')) return { message: `Tab ${i + 1} needs at least one image`, tab: 'tabs' }
  }

  return null
}

/* -------------------------------------------------------------------------- */
/*  Drawer                                                                    */
/* -------------------------------------------------------------------------- */

type Props = {
  project?: IProject
  nextOrder?: number // order suggested for a new project
}

const ProjectDrawer = ({ project, nextOrder = 1 }: Props) => {
  const isEdit = Boolean(project)

  const [open, setOpen] = useState(false)
  const [view, setView] = useState<DrawerTab>('general')

  const [d, setD] = useState<Draft>(() => emptyDraft(nextOrder))
  const [tabs, setTabs] = useState<TabDraft[]>([])
  const [files, setFiles] = useState<NonNullable<ProjectFiles['single']>>({})
  const [removed, setRemoved] = useState<string[]>([]) // publicIds of images to delete

  const [createProject, { isLoading: creating }] = useCreateProjectMutation()
  const [updateProject, { isLoading: updating }] = useUpdateProjectMutation()
  const busy = creating || updating

  const openDrawer = () => {
    if (project) {
      setD(draftFromProject(project))
      setTabs(tabsFromProject(project))
    } else {
      setD(emptyDraft(nextOrder))
      setTabs([emptyTab()])
    }
    setFiles({})
    setRemoved([])
    setView('general')
    setOpen(true)
  }

  /* ---- small helpers used by the form ---- */

  const upd = (path: Path, value: unknown) => setD((prev) => setIn(prev, path, value))
  const updTab = (i: number, path: Path, value: unknown) => setTabs((prev) => prev.map((t, j) => (j === i ? setIn(t, path, value) : t)))

  // English + Arabic field bound to a path inside the draft
  const F = (label: string | undefined, path: Path, rows?: number, hint?: string) => (
    <LField key={path.join('.')} label={label} value={getIn(d, path)} onChange={(v) => upd(path, v)} rows={rows} disabled={busy} hint={hint} />
  )

  // list of plain English + Arabic strings inside tab i
  const TabTextList = (
    i: number,
    key: 'overview' | 'features' | 'applications',
    title: string,
    addLabel: string,
    max: number,
    min = 0,
    rows?: number,
  ) => (
    <Repeater
      title={title}
      items={tabs[i][key]}
      onChange={(v) => updTab(i, [key], v)}
      make={emptyL}
      addLabel={addLabel}
      max={max}
      min={min}
      disabled={busy}
      compact
      render={(item, j) => <LField value={item} onChange={(v) => updTab(i, [key, j], v)} rows={rows} disabled={busy} />}
    />
  )

  const setFile = (key: SingleMediaKey, lang: Lang, file?: File) =>
    setFiles((prev) => ({ ...prev, [key]: { ...(prev[key] as LangFile), [lang]: file } }))

  const markRemoved = (publicId: string, on: boolean) =>
    setRemoved((prev) => (on ? (prev.includes(publicId) ? prev : [...prev, publicId]) : prev.filter((id) => id !== publicId)))

  // English + Arabic image pair for one single-image slot
  const Images = (key: SingleMediaKey, label: string, hint?: string) => (
    <div className="mb-4" key={key}>
      <h6 className="fw-bold mb-1">{label}</h6>
      {hint && <small className="text-muted d-block mb-2">{hint}</small>}

      <div className="row g-3">
        {LANGS.map(({ code, name }) => {
          const current = project?.[key]?.[code]?.[0]
          return (
            <div className="col-6" key={code}>
              <ImageSlot
                label={name}
                current={current}
                removed={Boolean(current && removed.includes(current.publicId))}
                file={files[key]?.[code]}
                disabled={busy}
                onFile={(f) => setFile(key, code, f)}
                onRemove={() => current && markRemoved(current.publicId, true)}
                onRestore={() => current && markRemoved(current.publicId, false)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )

  /* ---- submit ---- */

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const problem = findProblem(d, tabs, removed)
    if (problem) {
      toast.error(problem.message)
      setView(problem.tab)
      return
    }

    const text: ProjectText = {
      ...d,
      slug: d.slug.trim().toLowerCase(),
      order: Number(d.order) || 0,
      cta: { ...d.cta, buttonHref: d.cta.buttonHref.trim() },
      tabs: tabs.map(({ _id, label, overview, features, specs, applications }) => ({ _id, label, overview, features, specs, applications })),
    }

    // gallery files are matched by tab position, so build them from the final order
    const fileArg: ProjectFiles = { single: files, tabs: tabs.map((t) => t.files) }

    try {
      if (project) {
        await updateProject({ id: project._id, text, files: fileArg, removePublicIds: removed }).unwrap()
        toast.success('Project updated successfully')
      } else {
        await createProject({ text, files: fileArg }).unwrap()
        toast.success('Project created successfully')
      }
      setOpen(false)
      setFiles({})
      setRemoved([])
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  /* ---- drawer tabs ---- */

  const Switch = (id: string, key: 'isActive' | 'isFeatured' | 'showOnHome', label: string, hint: string) => (
    <div className="col-md-4">
      <div className="form-check form-switch">
        <input id={id} type="checkbox" className="form-check-input" checked={d[key]} disabled={busy} onChange={(e) => upd([key], e.target.checked)} />
        <label htmlFor={id} className="form-check-label fw-semibold">
          {label}
        </label>
      </div>
      <small className="text-muted">{hint}</small>
    </div>
  )

  const renderView = () => {
    switch (view) {
      case 'general':
        return (
          <>
            <div className="row g-3 mb-3">
              <div className="col-md-8">
                <label className="form-label small fw-semibold mb-1">Slug</label>
                <input
                  type="text"
                  className="form-control"
                  value={d.slug}
                  disabled={busy}
                  placeholder="office-glass-partitions"
                  onChange={(e) => upd(['slug'], e.target.value)}
                />
                <small className="text-muted">Used in the page link. Lowercase letters, numbers and hyphens. Must be unique.</small>
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold mb-1">Order</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={d.order}
                  disabled={busy}
                  onChange={(e) => upd(['order'], e.target.value === '' ? 0 : Number(e.target.value))}
                />
                <small className="text-muted">Lowest first.</small>
              </div>
            </div>

            <div className="row g-3 mb-4">
              {Switch('project-active', 'isActive', 'Visible on website', 'Turn off to hide without deleting.')}
              {Switch('project-featured', 'isFeatured', 'Large tile', 'Shown as the big tile on the Projects page.')}
              {Switch('project-home', 'showOnHome', 'Show on home page', 'Appears in the home page projects grid.')}
            </div>

            {F('Title', ['title'], undefined, 'Shown on the grid tile and as the heading of the detail page.')}
            {Images('cardImage', 'Card image', 'Grid tile on the Projects and home pages, and the thumbnail in "Other Projects".')}
          </>
        )

      case 'tabs':
        return (
          <Repeater
            title="Detail tabs (e.g. 100mm / 110mm)"
            items={tabs}
            onChange={setTabs}
            make={emptyTab}
            addLabel="Add tab"
            max={6}
            min={1}
            disabled={busy}
            render={(tab, i) => (
              <>
                <LField label="Tab label" value={tab.label} onChange={(v) => updTab(i, ['label'], v)} disabled={busy} />

                <h6 className="fw-bold mb-2">Gallery</h6>
                <div className="row g-3 mb-4">
                  {LANGS.map(({ code, name }) => (
                    <div className="col-md-6" key={code}>
                      <GalleryField
                        label={name}
                        current={tab.images[code]}
                        removed={removed}
                        files={tab.files[code] ?? []}
                        max={MAX_TAB_IMAGES}
                        disabled={busy}
                        onFiles={(list) => updTab(i, ['files', code], list)}
                        onToggleRemove={markRemoved}
                      />
                    </div>
                  ))}
                </div>
                <small className="text-muted d-block mb-3 mt-n2">If the Arabic gallery is empty, the website shows the English images.</small>

                {TabTextList(i, 'overview', 'Overview paragraphs', 'Add paragraph', 8, 1, 3)}
                {TabTextList(i, 'features', 'Key features', 'Add feature', 20)}

                <Repeater
                  title="Technical specifications"
                  items={tab.specs}
                  onChange={(v) => updTab(i, ['specs'], v)}
                  make={emptySpec}
                  addLabel="Add row"
                  max={25}
                  disabled={busy}
                  compact
                  render={(spec, j) => (
                    <>
                      <LField label="Name" value={spec.label} onChange={(v) => updTab(i, ['specs', j, 'label'], v)} disabled={busy} />
                      <LField label="Value" value={spec.value} onChange={(v) => updTab(i, ['specs', j, 'value'], v)} disabled={busy} />
                    </>
                  )}
                />

                {TabTextList(i, 'applications', 'Applications', 'Add application', 25)}
              </>
            )}
          />
        )

      case 'labels':
        return (
          <>
            <p className="text-muted small">Headings on the project detail page. They start with the default text; change them only if needed.</p>
            {(Object.keys(LABEL_NAMES) as (keyof ProjectLabels)[]).map((k) => F(LABEL_NAMES[k], ['labels', k]))}
            <button type="button" className="btn btn-sm btn-light" disabled={busy} onClick={() => upd(['labels'], clone(DEFAULT_LABELS))}>
              Reset to default text
            </button>
          </>
        )

      case 'cta':
        return (
          <>
            <p className="text-muted small">The &quot;Free quote&quot; banner in the sidebar of the detail page.</p>
            {F('Badge', ['cta', 'badge'])}
            {F('Heading', ['cta', 'heading'], 2)}
            {F('Text', ['cta', 'text'], 2)}
            {F('Button label', ['cta', 'buttonLabel'])}

            <div className="mb-3" style={{ maxWidth: 360 }}>
              <label className="form-label small fw-semibold mb-1">Button link</label>
              <input
                type="text"
                className="form-control"
                value={d.cta.buttonHref}
                disabled={busy}
                onChange={(e) => upd(['cta', 'buttonHref'], e.target.value)}
              />
            </div>

            {Images('ctaImage', 'Background image (optional)', 'Leave empty to use the website default image.')}

            <button type="button" className="btn btn-sm btn-light" disabled={busy} onClick={() => upd(['cta'], clone(DEFAULT_CTA))}>
              Reset text to default
            </button>
          </>
        )

      case 'seo':
        return (
          <>
            {F('Meta title (optional)', ['seo', 'metaTitle'])}
            {F('Meta description (optional)', ['seo', 'metaDescription'], 3)}
            {Images('seoImage', 'Social share image (optional)')}
          </>
        )
    }
  }

  return (
    <>
      {isEdit ? (
        <button type="button" className="btn btn-soft-dark" onClick={openDrawer} title="Edit">
          <IconifyIcon icon="solar:pen-2-broken" />
        </button>
      ) : (
        <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={openDrawer}>
          <IconifyIcon icon="solar:add-circle-broken" />
          Add project
        </button>
      )}

      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
          onClick={() => !busy && setOpen(false)}
        />
      )}

      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg d-flex flex-column"
        style={{
          width: 950,
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
        }}>
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center flex-shrink-0 text-start">
          <h5 className="mb-0 fw-bold">{isEdit ? 'Edit Project' : 'Add Project'}</h5>
          <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>

        {open && (
          <form onSubmit={handleSubmit} className="d-flex flex-column flex-grow-1 overflow-hidden text-start">
            <ul className="nav nav-tabs px-3 pt-2 flex-shrink-0 flex-nowrap overflow-auto">
              {DRAWER_TABS.map(({ id, label }) => (
                <li className="nav-item" key={id}>
                  <button type="button" className={`nav-link text-nowrap ${view === id ? 'active' : ''}`} onClick={() => setView(id)}>
                    {label}
                    {id === 'tabs' && <span className="badge bg-primary-subtle text-primary ms-1">{tabs.length}</span>}
                  </button>
                </li>
              ))}
            </ul>

            <div className="p-3 flex-grow-1 overflow-auto">{renderView()}</div>

            <div className="p-3 border-top bg-light d-grid d-sm-flex justify-content-sm-end gap-2 flex-shrink-0">
              <button type="button" className="btn btn-light" disabled={busy} onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving...' : isEdit ? 'Save changes' : 'Create project'}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  )
}

export default ProjectDrawer
