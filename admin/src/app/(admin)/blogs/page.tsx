/* eslint-disable @next/next/no-img-element */
'use client'
import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import RichTextEditor from '@/components/RichTextEditor'
import {
  useGetInsightsContentQuery,
  useUpdateInsightsContentMutation,
  useGetAdminInsightCategoriesQuery,
  useCreateInsightCategoryMutation,
  useUpdateInsightCategoryMutation,
  useDeleteInsightCategoryMutation,
  useGetAdminInsightsQuery,
  useGetInsightByIdQuery,
  useCreateInsightMutation,
  useUpdateInsightMutation,
  useDeleteInsightMutation,
  type InsightText,
  type InsightFiles,
  type InsightsContentText,
  type InsightsContentFiles,
  type CategoryText,
  type Insight,
  type InsightCategory,
  categoryIdOf,
  INSIGHT_SLOTS,
  INSIGHT_TONES,
  SOCIAL_PLATFORMS,
  MAX_PARAGRAPHS,
  MAX_TAGS,
  MAX_RELATED,
} from '@/store/insightsApi'

type Lang = 'en' | 'ar'
const langs: Lang[] = ['en', 'ar']
const loc = () => ({ en: '', ar: '' })
const link = () => ({ label: loc(), href: loc() })
const heading = () => ({ label: loc(), title: loc(), description: loc() })
const banner = () => ({ eyebrow: loc(), title: loc(), accent: loc(), description: loc(), homeLabel: loc() })
const seo = () => ({ metaTitle: loc(), metaDescription: loc(), ogTitle: loc(), ogDescription: loc() })
const contentDefault = (): InsightsContentText => ({
  home: { ...heading(), viewAllButton: link(), listCount: 3 },
  listing: {
    banner: { ...banner(), currentLabel: loc() },
    highlights: heading(),
    social: { enabled: true, platform: 'instagram', text: loc(), postedAt: new Date().toISOString(), href: '' },
    promo: { enabled: true, title: loc(), imageAlt: loc(), href: loc() },
    allPosts: { label: loc(), title: loc(), pageSize: 6, emptyMessage: loc() },
    seo: seo(),
  },
  detail: {
    banner: { ...banner(), insightsLabel: loc(), currentLabel: loc() },
    heading: heading(),
    sidebarCta: { enabled: true, badge: loc(), title: loc(), text: loc(), button: link() },
    sidebarCount: 4,
    seoSuffix: loc(),
  },
  labels: {
    readTime: { en: '{minutes} min read', ar: '{minutes} دقائق قراءة' },
    tagsLabel: loc(),
    writtenByLabel: loc(),
    backToAllLabel: loc(),
    otherBlogsTitle: loc(),
    viewAllLabel: loc(),
    readMoreLabel: loc(),
  },
})
const articleDefault = (category: string): InsightText => ({
  category,
  title: loc(),
  slug: loc(),
  summary: loc(),
  body: { lead: loc(), quote: { text: loc(), by: loc() }, paragraphs: [] },
  tags: [],
  author: { name: loc(), role: loc(), bio: loc() },
  coverAlt: loc(),
  publishedAt: new Date().toISOString(),
  readTimeMinutes: 3,
  status: 'draft',
  order: 0,
  placement: { slot: 'none', tone: 'navy', slotOrder: 0, showOnHome: false, homeFeatured: false, homeOrder: 0 },
  relatedInsights: [],
  seo: seo(),
})
const categoryDefault = (): CategoryText => ({ name: loc(), slug: loc(), order: 0, active: true })
// Copy only fields defined in the text template; uploaded media and Mongo metadata stay out of the payload.
function merge<T>(template: T, source: unknown): T {
  if (source == null) return template
  if (Array.isArray(template)) return (Array.isArray(source) ? source : template) as T
  if (typeof template === 'object' && template !== null)
    return Object.fromEntries(Object.entries(template).map(([k, v]) => [k, merge(v, (source as Record<string, unknown>)[k])])) as T
  return (typeof source === typeof template ? source : template) as T
}
const message = (e: unknown) => (e as { data?: { message?: string } })?.data?.message || 'Unable to complete request'
const label = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
const choices: Record<string, readonly string[]> = {
  slot: INSIGHT_SLOTS,
  tone: INSIGHT_TONES,
  platform: SOCIAL_PLATFORMS,
  status: ['draft', 'published'],
}
const bounds: Record<string, [number, number]> = { listCount: [1, 6], pageSize: [3, 48], sidebarCount: [1, 10], readTimeMinutes: [1, 120] }
function Field({ name, value, onChange, path = name }: { name: string; value: unknown; onChange: (v: unknown) => void; path?: string }) {
  const key = path.split('.').pop() || name
  if (Array.isArray(value)) {
    const max = key === 'paragraphs' ? MAX_PARAGRAPHS : MAX_TAGS
    return (
      <div className="border rounded p-3 mb-3">
        <h6>
          {label(name)} ({value.length}/{max})
        </h6>
        {value.map((v, i) => (
          <div key={i} className="border-bottom mb-2">
            <Field name={`${i + 1}`} value={v} path={`${path}.${i}`} onChange={(x) => onChange(value.map((a, j) => (i === j ? x : a)))} />
            <button type="button" className="btn btn-sm btn-outline-danger mb-2" onClick={() => onChange(value.filter((_, j) => i !== j))}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" disabled={value.length >= max} className="btn btn-sm btn-outline-primary" onClick={() => onChange([...value, loc()])}>
          Add {label(name)}
        </button>
      </div>
    )
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (typeof obj.en === 'string' && typeof obj.ar === 'string')
      return (
        <div className="mb-3">
          <label className="form-label fw-semibold">{label(name)}</label>
          <div className="row g-3">
            {langs.map((lang) => (
              <div className="col-md-6" key={lang}>
                <label className="form-label small">{lang === 'en' ? 'English' : 'Arabic'}</label>
                {/^(body\.(lead|paragraphs|quote\.text)|author\.bio)/.test(path) ? (
                  <RichTextEditor
                    value={String(obj[lang])}
                    onChange={(html) => onChange({ ...obj, [lang]: html })}
                    disabled={false}
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    lang={lang}
                  />
                ) : (
                  <textarea
                    rows={2}
                    className="form-control"
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    value={String(obj[lang])}
                    onChange={(e) => onChange({ ...obj, [lang]: e.target.value })}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )
    return (
      <div className="border rounded p-3 mb-3">
        <h6>{label(name)}</h6>
        {Object.entries(obj).map(([k, v]) => (
          <Field key={k} name={k} path={`${path}.${k}`} value={v} onChange={(x) => onChange({ ...obj, [k]: x })} />
        ))}
      </div>
    )
  }
  if (typeof value === 'boolean')
    return (
      <div className="form-check mb-3">
        <label className="form-check-label">
          <input type="checkbox" className="form-check-input" checked={value} onChange={(e) => onChange(e.target.checked)} /> {label(name)}
        </label>
      </div>
    )
  return (
    <label className="form-label d-block mb-3">
      {label(name)}
      {choices[key] ? (
        <select className="form-select" value={String(value)} onChange={(e) => onChange(e.target.value)}>
          {choices[key].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : typeof value === 'number' ? (
        <input
          className="form-control"
          type="number"
          min={bounds[key]?.[0] ?? 0}
          max={bounds[key]?.[1]}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      ) : key.endsWith('At') ? (
        <input
          className="form-control"
          type="date"
          value={String(value).slice(0, 10)}
          onChange={(e) => {
            if (e.target.value) onChange(new Date(e.target.value + 'T00:00:00Z').toISOString())
          }}
        />
      ) : (
        <input className="form-control" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}
type MediaPair = { en: { url: string }[]; ar: { url: string }[] }
function ImagePicker({
  title,
  media,
  files,
  onChange,
}: {
  title: string
  media?: MediaPair
  files: Partial<Record<Lang, File>>
  onChange: (lang: Lang, file?: File) => void
}) {
  const [preview, setPreview] = useState<Partial<Record<Lang, string>>>({})
  useEffect(() => {
    const urls: Partial<Record<Lang, string>> = {}
    for (const l of langs) if (files[l]) urls[l] = URL.createObjectURL(files[l]!)
    setPreview(urls)
    return () => Object.values(urls).forEach(URL.revokeObjectURL)
  }, [files.en, files.ar])
  return (
    <div className="border rounded p-3 mb-3">
      <h6>{title}</h6>
      <div className="row g-3">
        {langs.map((l) => (
          <div className="col-md-6" key={l}>
            <label className="form-label">{l === 'en' ? 'English' : 'Arabic'}</label>
            <input type="file" accept="image/*" className="form-control" onChange={(e) => onChange(l, e.target.files?.[0])} />
            {(preview[l] || media?.[l]?.[0]?.url) && (
              <img
                className="rounded mt-2"
                style={{ width: 160, height: 90, objectFit: 'cover' }}
                src={preview[l] || media?.[l]?.[0]?.url}
                alt="Preview"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
function Drawer({
  title,
  close,
  save,
  busy,
  children,
}: {
  title: string
  close: () => void
  save: () => void
  busy: boolean
  children: React.ReactNode
}) {
  return (
    <>
      <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: '#0008', zIndex: 1040 }} onClick={() => !busy && close()} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="position-fixed top-0 end-0 bg-white h-100 shadow d-flex flex-column"
        style={{ width: 850, maxWidth: '100vw', zIndex: 1050 }}>
        <div className="p-3 border-bottom d-flex justify-content-between">
          <h5>{title}</h5>
          <button className="btn btn-light" disabled={busy} onClick={close}>
            Close
          </button>
        </div>
        <div className="p-3 flex-grow-1" style={{ overflowY: 'auto', minHeight: 0 }}>
          <fieldset disabled={busy}>{children}</fieldset>
        </div>
        <div className="p-3 border-top d-flex justify-content-end gap-2">
          <button className="btn btn-light" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={busy} onClick={save}>
            {busy ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </>
  )
}
function ArticleEditor({
  id,
  categories,
  articles,
  close,
}: {
  id: string | null
  categories: InsightCategory[]
  articles: Insight[]
  close: () => void
}) {
  const query = useGetInsightByIdQuery(id || '', { skip: !id })
  const [create, c] = useCreateInsightMutation()
  const [update, u] = useUpdateInsightMutation()
  const [draft, setDraft] = useState(() => articleDefault(categories[0]?._id || ''))
  const [files, setFiles] = useState<InsightFiles>({})
  const [ready, setReady] = useState(!id)
  useEffect(() => {
    if (query.currentData) {
      const a = query.currentData
      setDraft({ ...merge(articleDefault(categoryIdOf(a)), a), category: categoryIdOf(a) })
      setReady(true)
    }
  }, [query.currentData])
  const busy = c.isLoading || u.isLoading
  const save = async () => {
    if (
      !draft.category ||
      !draft.title.en.trim() ||
      !draft.title.ar.trim() ||
      !draft.summary.en.trim() ||
      !draft.summary.ar.trim() ||
      !draft.body.lead.en.trim() ||
      !draft.body.lead.ar.trim()
    )
      return toast.error('Category, title, summary and lead are required in both languages')
    try {
      if (id) await update({ id, data: draft, files }).unwrap()
      else await create({ data: draft, files }).unwrap()
      toast.success('Article saved')
      close()
    } catch (e) {
      toast.error(message(e))
    }
  }
  if (!ready)
    return (
      <Drawer title="Edit article" close={close} save={() => {}} busy={false}>
        {query.isError ? 'Unable to load article. Close and retry.' : 'Loading...'}
      </Drawer>
    )
  const slots = [
    ['Card image', 'cardImage', query.currentData?.cardImage],
    ['Cover image', 'coverImage', query.currentData?.coverImage],
    ['Author avatar', 'authorAvatar', query.currentData?.author.avatar],
    ['SEO image', 'seoImage', query.currentData?.seo.ogImage],
  ] as const
  return (
    <Drawer title={id ? 'Edit article' : 'Add article'} close={close} save={save} busy={busy}>
      <label className="form-label">Category</label>
      <select className="form-select mb-3" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
        <option value="">Select category</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name.en} / {c.name.ar}
          </option>
        ))}
      </select>
      {Object.entries(draft)
        .filter(([k]) => !['category', 'relatedInsights'].includes(k))
        .map(([k, v]) => (
          <Field key={k} name={k} value={v} onChange={(x) => setDraft((p) => ({ ...p, [k]: x }))} />
        ))}
      <h6>Related articles (maximum {MAX_RELATED})</h6>
      {articles
        .filter((a) => a._id !== id)
        .map((a) => (
          <label className="d-block mb-2" key={a._id}>
            <input
              type="checkbox"
              checked={draft.relatedInsights?.includes(a._id) ?? false}
              disabled={!draft.relatedInsights?.includes(a._id) && (draft.relatedInsights?.length ?? 0) >= MAX_RELATED}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  relatedInsights: e.target.checked ? [...(p.relatedInsights ?? []), a._id] : (p.relatedInsights ?? []).filter((x) => x !== a._id),
                }))
              }
            />{' '}
            {a.title.en}
          </label>
        ))}
      {slots.map(([title, key, media]) => (
        <ImagePicker
          key={key}
          title={title}
          media={media}
          files={{ en: files[`${key}En`], ar: files[`${key}Ar`] }}
          onChange={(l, f) => setFiles((p) => ({ ...p, [`${key}${l === 'en' ? 'En' : 'Ar'}`]: f }))}
        />
      ))}
    </Drawer>
  )
}
function CategoryEditor({ item, close }: { item: InsightCategory | null; close: () => void }) {
  const [draft, setDraft] = useState(() => merge(categoryDefault(), item))
  const [create, c] = useCreateInsightCategoryMutation()
  const [update, u] = useUpdateInsightCategoryMutation()
  return (
    <Drawer
      title={item ? 'Edit category' : 'Add category'}
      close={close}
      busy={c.isLoading || u.isLoading}
      save={async () => {
        if (!draft.name.en.trim() || !draft.name.ar.trim()) return toast.error('Both names are required')
        try {
          if (item) await update({ id: item._id, data: draft }).unwrap()
          else await create(draft).unwrap()
          toast.success('Category saved')
          close()
        } catch (e) {
          toast.error(message(e))
        }
      }}>
      {Object.entries(draft).map(([k, v]) => (
        <Field key={k} name={k} value={v} onChange={(x) => setDraft((p) => ({ ...p, [k]: x }))} />
      ))}
    </Drawer>
  )
}
function ContentEditor() {
  const q = useGetInsightsContentQuery()
  const [save, s] = useUpdateInsightsContentMutation()
  const [draft, setDraft] = useState<InsightsContentText>(contentDefault)
  const [files, setFiles] = useState<InsightsContentFiles>({})
  const [tab, setTab] = useState<keyof InsightsContentText>('home')
  useEffect(() => {
    if (q.isSuccess) setDraft(merge(contentDefault(), q.data))
  }, [q.data, q.isSuccess])
  const slots = [
    ['listing', 'Listing banner', 'listingBannerImage', q.data?.listing.banner.image],
    ['listing', 'Promo image', 'promoImage', q.data?.listing.promo.image],
    ['listing', 'Listing SEO image', 'listingSeoImage', q.data?.listing.seo.ogImage],
    ['detail', 'Detail banner', 'detailBannerImage', q.data?.detail.banner.image],
    ['detail', 'Sidebar CTA', 'sidebarCtaImage', q.data?.detail.sidebarCta.image],
  ] as const
  if (q.isLoading) return <p>Loading settings...</p>
  if (q.isError)
    return (
      <button className="btn btn-primary" onClick={() => q.refetch()}>
        Retry settings
      </button>
    )
  return (
    <div className="card card-body">
      <div className="d-flex gap-2 flex-wrap mb-3">
        {(['home', 'listing', 'detail', 'labels'] as const).map((k) => (
          <button key={k} className={`btn ${tab === k ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab(k)}>
            {label(k)}
          </button>
        ))}
      </div>
      <fieldset disabled={s.isLoading}>
        <Field name={tab} value={draft[tab]} onChange={(v) => setDraft((p) => ({ ...p, [tab]: v }))} />
        {slots
          .filter(([section]) => section === tab)
          .map(([, title, key, media]) => (
            <ImagePicker
              key={key}
              title={title}
              media={media}
              files={{ en: files[`${key}En`], ar: files[`${key}Ar`] }}
              onChange={(l, f) => setFiles((p) => ({ ...p, [`${key}${l === 'en' ? 'En' : 'Ar'}`]: f }))}
            />
          ))}
      </fieldset>
      <button
        className="btn btn-primary align-self-start"
        disabled={s.isLoading}
        onClick={async () => {
          try {
            const result = await save({ data: draft, files }).unwrap()
            setDraft(merge(contentDefault(), result))
            setFiles({})
            toast.success('Settings saved')
          } catch (e) {
            toast.error(message(e))
          }
        }}>
        {s.isLoading ? 'Saving...' : 'Save settings'}
      </button>
    </div>
  )
}
export default function BlogsAdminPage() {
  const [tab, setTab] = useState<'articles' | 'categories' | 'settings'>('articles')
  const [article, setArticle] = useState<string | null | undefined>(undefined)
  const [category, setCategory] = useState<InsightCategory | null | undefined>(undefined)
  const [filter, setFilter] = useState('all')
  const [status, setStatus] = useState('all')
  const a = useGetAdminInsightsQuery()
  const c = useGetAdminInsightCategoriesQuery()
  const [deleteArticle, da] = useDeleteInsightMutation()
  const [deleteCategory, dc] = useDeleteInsightCategoryMutation()
  const articles = a.data ?? []
  const categories = c.data ?? []
  const remove = async (id: string, kind: 'article' | 'category') => {
    if (!confirm(`Delete ${kind}?`)) return
    try {
      if (kind === 'article') await deleteArticle(id).unwrap()
      else await deleteCategory(id).unwrap()
      toast.success('Deleted successfully')
    } catch (e) {
      toast.error(message(e))
    }
  }
  return (
    <div className="container-fluid py-4">
      <h4>Insights & Resources / Blogs</h4>
      <div className="d-flex gap-2 flex-wrap my-4">
        {(['articles', 'categories', 'settings'] as const).map((k) => (
          <button key={k} className={`btn ${tab === k ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab(k)}>
            {label(k)}
          </button>
        ))}
      </div>
      {tab === 'settings' ? (
        <ContentEditor />
      ) : a.isLoading || c.isLoading ? (
        <p>Loading...</p>
      ) : a.isError || c.isError ? (
        <button
          className="btn btn-primary"
          onClick={() => {
            a.refetch()
            c.refetch()
          }}>
          Retry
        </button>
      ) : tab === 'articles' ? (
        <>
          <div className="d-flex gap-2 flex-wrap mb-3">
            <select className="form-select w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name.en}
                </option>
              ))}
            </select>
            <select className="form-select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <button className="btn btn-primary ms-auto" disabled={!categories.length} onClick={() => setArticle(null)}>
              Add Blog
            </button>
          </div>
          {!categories.length && <p>Create a category first.</p>}
          <div className="card table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {['Title (EN)', 'Title (AR)', 'Category', 'Published', 'Status', 'Placement', 'Actions'].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {articles
                  .filter((x) => (filter === 'all' || categoryIdOf(x) === filter) && (status === 'all' || x.status === status))
                  .map((x) => (
                    <tr key={x._id}>
                      <td>{x.title.en}</td>
                      <td dir="rtl">{x.title.ar}</td>
                      <td>{categories.find((c) => c._id === categoryIdOf(x))?.name.en}</td>
                      <td>{x.publishedAt.slice(0, 10)}</td>
                      <td>{x.status}</td>
                      <td>{x.placement.slot}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => setArticle(x._id)}>
                          Edit
                        </button>
                        <button className="btn btn-sm btn-outline-danger" disabled={da.isLoading} onClick={() => remove(x._id, 'article')}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <button className="btn btn-primary mb-3" onClick={() => setCategory(null)}>
            Add Category
          </button>
          <div className="card table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {['English', 'Arabic', 'Slug', 'Order', 'Status', 'Actions'].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.map((x) => (
                  <tr key={x._id}>
                    <td>{x.name.en}</td>
                    <td dir="rtl">{x.name.ar}</td>
                    <td>{x.slug.en}</td>
                    <td>{x.order}</td>
                    <td>{x.active ? 'Active' : 'Hidden'}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => setCategory(x)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" disabled={dc.isLoading} onClick={() => remove(x._id, 'category')}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {article !== undefined && (
        <ArticleEditor key={article ?? 'new'} id={article} categories={categories} articles={articles} close={() => setArticle(undefined)} />
      )}
      {category !== undefined && <CategoryEditor key={category?._id ?? 'new'} item={category} close={() => setCategory(undefined)} />}
    </div>
  )
}
