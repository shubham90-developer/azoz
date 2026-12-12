'use client'

import React from 'react'
import type { AboutSections, HomeAboutPayload, Localized, Member } from '@/store/homeAboutApi'
import { ImageField, LocalizedField, SectionTitle } from './fields'

const ICONS = ['award', 'shield', 'lightbulb', 'hand', 'heart', 'flame', 'arrows']
const empty = (): Localized => ({ en: '', ar: '' })

export const hasEmptySection = (f: AboutSections): string | null => {
  const bad = (v: Localized) => !v.en.trim() || !v.ar.trim()
  const { breadcrumb: b, overview: o, values: v, team: t } = f
  if (!f.seo.title.trim() || !f.seo.description.trim()) return 'the SEO fields'
  if ([b.eyebrow, b.title, b.accent, b.homeLabel, b.currentLabel].some(bad)) return 'the banner'
  if ([o.badge, o.title, o.description, ...o.cards.flatMap((c) => [c.title, c.text])].some(bad)) return 'Company Overview'
  if ([v.badge, v.title, ...v.items.flatMap((c) => [c.title, c.text])].some(bad)) return 'Core Values'
  if ([t.badge, t.title, t.description, ...t.members.flatMap((m) => [m.name, m.role])].some(bad)) return 'the team'
  return null
}

// Add / remove / reorder wrapper used by cards, values and members
function List<T>({
  items,
  max,
  noun,
  make,
  onChange,
  render,
}: {
  items: T[]
  max: number
  noun: string
  make: () => T
  onChange: (next: T[]) => void
  render: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode
}) {
  const move = (i: number, by: number) => {
    const next = [...items]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    onChange(next)
  }
  return (
    <>
      {items.map((item, i) => (
        <div key={(item as { key?: string }).key ?? i} className="border rounded p-2 mb-2">
          <div className="d-flex gap-1 align-items-center mb-2">
            <span className="small fw-semibold me-auto">
              {noun} {i + 1}
            </span>
            <button type="button" className="btn btn-sm btn-light" disabled={i === 0} onClick={() => move(i, -1)}>
              ↑
            </button>
            <button type="button" className="btn btn-sm btn-light" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
              ↓
            </button>
            <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => onChange(items.filter((_, x) => x !== i))}>
              Remove
            </button>
          </div>
          {render(item, (patch) => onChange(items.map((x, n) => (n === i ? { ...x, ...patch } : x))))}
        </div>
      ))}
      <button type="button" className="btn btn-sm btn-soft-primary" disabled={items.length >= max} onClick={() => onChange([...items, make()])}>
        Add {noun.toLowerCase()}
      </button>
    </>
  )
}

type Props = {
  form: HomeAboutPayload
  setForm: React.Dispatch<React.SetStateAction<HomeAboutPayload>>
  extra: Record<string, File>
  setExtra: React.Dispatch<React.SetStateAction<Record<string, File>>>
  showErrors: boolean
}

export default function AboutPageSections({ form, setForm, extra, setExtra, showErrors }: Props) {
  const patch = <K extends keyof AboutSections>(key: K, value: Partial<AboutSections[K]>) =>
    setForm((p) => ({ ...p, [key]: { ...p[key], ...value } }))

  const setFile = (name: string, file: File | null) =>
    setExtra((p) => {
      const next = { ...p }
      if (file) next[name] = file
      else delete next[name]
      return next
    })

  // Pictures bundled with the website (/img/...) cannot be previewed from the admin
  const preview = (url?: string) => (url?.startsWith('http') ? url : '')

  const text = (label: string, value: Localized, onChange: (v: Localized) => void, multiline?: boolean) => (
    <LocalizedField label={label} value={value} onChange={onChange} multiline={multiline} invalid={showErrors} />
  )

  const { seo, breadcrumb: b, overview: o, values: v, team: t } = form

  return (
    <>
      <SectionTitle>About page: SEO (English only)</SectionTitle>
      <input
        className="form-control form-control-sm mb-2"
        placeholder="Page title"
        value={seo.title}
        onChange={(e) => patch('seo', { title: e.target.value })}
      />
      <textarea
        className="form-control form-control-sm mb-2"
        placeholder="Meta description"
        value={seo.description}
        onChange={(e) => patch('seo', { description: e.target.value })}
      />

      <SectionTitle>About page: Top banner</SectionTitle>
      {text('Small line', b.eyebrow, (x) => patch('breadcrumb', { eyebrow: x }))}
      {text('Heading', b.title, (x) => patch('breadcrumb', { title: x }))}
      {text('Heading second line', b.accent, (x) => patch('breadcrumb', { accent: x }))}
      {text('Breadcrumb: home', b.homeLabel, (x) => patch('breadcrumb', { homeLabel: x }))}
      {text('Breadcrumb: current page', b.currentLabel, (x) => patch('breadcrumb', { currentLabel: x }))}
      <ImageField
        title="Background picture"
        savedUrl={preview(b.image?.url)}
        file={extra.breadcrumbImage ?? null}
        onFile={(f) => setFile('breadcrumbImage', f)}
      />

      <SectionTitle>About page: Company Overview</SectionTitle>
      {text('Badge', o.badge, (x) => patch('overview', { badge: x }))}
      {text('Title', o.title, (x) => patch('overview', { title: x }))}
      {text('Description', o.description, (x) => patch('overview', { description: x }), true)}
      <List
        items={o.cards}
        max={8}
        noun="Card"
        make={() => ({ title: empty(), text: empty() })}
        onChange={(cards) => patch('overview', { cards })}
        render={(c, set) => (
          <>
            {text('Title', c.title, (x) => set({ title: x }))}
            {text('Text', c.text, (x) => set({ text: x }), true)}
          </>
        )}
      />

      <SectionTitle>About page: Core Values</SectionTitle>
      {text('Badge', v.badge, (x) => patch('values', { badge: x }))}
      {text('Title', v.title, (x) => patch('values', { title: x }))}
      <List
        items={v.items}
        max={12}
        noun="Value"
        make={() => ({ icon: 'award', title: empty(), text: empty() })}
        onChange={(items) => patch('values', { items })}
        render={(c, set) => (
          <>
            <select className="form-select form-select-sm mb-2" value={c.icon} onChange={(e) => set({ icon: e.target.value })}>
              {ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  Icon: {icon}
                </option>
              ))}
            </select>
            {text('Title', c.title, (x) => set({ title: x }))}
            {text('Text', c.text, (x) => set({ text: x }), true)}
          </>
        )}
      />

      <SectionTitle>About page: Team</SectionTitle>
      {text('Badge', t.badge, (x) => patch('team', { badge: x }))}
      {text('Title', t.title, (x) => patch('team', { title: x }))}
      {text('Description', t.description, (x) => patch('team', { description: x }), true)}
      <List
        items={t.members}
        max={12}
        noun="Member"
        make={(): Member => ({
          key: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
          name: empty(),
          role: empty(),
          linkedin: '',
          email: '',
        })}
        onChange={(members) => patch('team', { members })}
        render={(m, set) => (
          <>
            {text('Name', m.name, (x) => set({ name: x }))}
            {text('Role', m.role, (x) => set({ role: x }))}
            <input
              className="form-control form-control-sm mb-2"
              placeholder="LinkedIn URL (optional)"
              value={m.linkedin}
              onChange={(e) => set({ linkedin: e.target.value })}
            />
            <input
              className="form-control form-control-sm mb-2"
              placeholder="Email (optional)"
              value={m.email}
              onChange={(e) => set({ email: e.target.value })}
            />
            <ImageField title="Photo" savedUrl={preview(m.photo?.url)} file={extra[m.key] ?? null} onFile={(f) => setFile(m.key, f)} />
          </>
        )}
      />
    </>
  )
}
