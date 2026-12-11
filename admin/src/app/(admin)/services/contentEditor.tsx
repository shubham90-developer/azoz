'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'

import { useGetServicesContentQuery, useUpdateServicesContentMutation } from '@/store/servicesApi'
import type { ServicesContent, ServicesContentFiles, ServicesContentText } from '@/store/servicesApi'

import { LocalizedField, MediaField, Section } from './formParts'
import type { FilesState } from './formParts'
import { emptyL, isPartialL, lz, trimL } from './serviceDraft'

/* -------------------------------------------------------------------------- */
/*  Draft helpers                                                             */
/* -------------------------------------------------------------------------- */

const emptyContent = (): ServicesContentText => ({
  home: {
    label: emptyL(),
    title: emptyL(),
    description: emptyL(),
    sideDescription: emptyL(),
    prevLabel: emptyL(),
    nextLabel: emptyL(),
    slideLabel: emptyL(),
  },
  page: { eyebrow: emptyL(), title: emptyL(), accent: emptyL(), homeLabel: emptyL(), currentLabel: emptyL() },
  detailLabels: { overviewHeading: emptyL(), featuresLabel: emptyL(), breadcrumbHome: emptyL(), breadcrumbServices: emptyL() },
  seo: { metaTitle: emptyL(), metaDescription: emptyL(), ogTitle: emptyL(), ogDescription: emptyL() },
})

const toContentDraft = (c?: ServicesContent | null): ServicesContentText => {
  if (!c) return emptyContent()

  return {
    home: {
      label: lz(c.home?.label),
      title: lz(c.home?.title),
      description: lz(c.home?.description),
      sideDescription: lz(c.home?.sideDescription),
      prevLabel: lz(c.home?.prevLabel),
      nextLabel: lz(c.home?.nextLabel),
      slideLabel: lz(c.home?.slideLabel),
    },
    page: {
      eyebrow: lz(c.page?.eyebrow),
      title: lz(c.page?.title),
      accent: lz(c.page?.accent),
      homeLabel: lz(c.page?.homeLabel),
      currentLabel: lz(c.page?.currentLabel),
    },
    detailLabels: {
      overviewHeading: lz(c.detailLabels?.overviewHeading),
      featuresLabel: lz(c.detailLabels?.featuresLabel),
      breadcrumbHome: lz(c.detailLabels?.breadcrumbHome),
      breadcrumbServices: lz(c.detailLabels?.breadcrumbServices),
    },
    seo: {
      metaTitle: lz(c.seo?.metaTitle),
      metaDescription: lz(c.seo?.metaDescription),
      ogTitle: lz(c.seo?.ogTitle),
      ogDescription: lz(c.seo?.ogDescription),
    },
  }
}

const LANG_NAMES = { en: 'English', ar: 'Arabic' } as const

const validateContent = (d: ServicesContentText): string | null => {
  const required: [string, { en: string; ar: string }][] = [
    ['home section label', d.home.label],
    ['home section title', d.home.title],
    ['home section description', d.home.description],
    ['home section side description', d.home.sideDescription],
    ['banner small line', d.page.eyebrow],
    ['banner title', d.page.title],
    ['banner highlighted word', d.page.accent],
    ['breadcrumb "Home" label', d.page.homeLabel],
    ['breadcrumb current page label', d.page.currentLabel],
    ['overview heading', d.detailLabels.overviewHeading],
    ['features label', d.detailLabels.featuresLabel],
    ['detail page breadcrumb "Home"', d.detailLabels.breadcrumbHome],
    ['detail page breadcrumb "Our Services"', d.detailLabels.breadcrumbServices],
  ]

  for (const [label, v] of required) {
    for (const code of ['en', 'ar'] as const) {
      if (!v[code].trim()) return `Please enter ${label} (${LANG_NAMES[code]})`
    }
  }

  const optional: [string, { en: string; ar: string }][] = [
    ['previous button label', d.home.prevLabel],
    ['next button label', d.home.nextLabel],
    ['slide label', d.home.slideLabel],
    ['SEO meta title', d.seo.metaTitle],
    ['SEO meta description', d.seo.metaDescription],
    ['SEO share title', d.seo.ogTitle],
    ['SEO share description', d.seo.ogDescription],
  ]

  for (const [label, v] of optional) {
    if (isPartialL(v)) return `${label}: fill in both English and Arabic, or leave both empty`
  }

  return null
}

/* -------------------------------------------------------------------------- */
/*  Form                                                                      */
/* -------------------------------------------------------------------------- */

const ContentForm = ({ content }: { content: ServicesContent | null }) => {
  const [draft, setDraft] = useState<ServicesContentText>(() => toContentDraft(content))
  const [files, setFiles] = useState<FilesState>({})
  const [pickerKey, setPickerKey] = useState(0)

  const [save, { isLoading }] = useUpdateServicesContentMutation()

  const setFile = (name: string, file?: File) => setFiles((prev) => ({ ...prev, [name]: file }))

  const reset = () => {
    setDraft(toContentDraft(content))
    setFiles({})
    setPickerKey((k) => k + 1)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()

    const problem = validateContent(draft)
    if (problem) {
      toast.error(problem)
      return
    }

    // every section is sent, so the very first save also works
    const data: ServicesContentText = {
      home: {
        label: trimL(draft.home.label),
        title: trimL(draft.home.title),
        description: trimL(draft.home.description),
        sideDescription: trimL(draft.home.sideDescription),
        prevLabel: trimL(draft.home.prevLabel),
        nextLabel: trimL(draft.home.nextLabel),
        slideLabel: trimL(draft.home.slideLabel),
      },
      page: {
        eyebrow: trimL(draft.page.eyebrow),
        title: trimL(draft.page.title),
        accent: trimL(draft.page.accent),
        homeLabel: trimL(draft.page.homeLabel),
        currentLabel: trimL(draft.page.currentLabel),
      },
      detailLabels: {
        overviewHeading: trimL(draft.detailLabels.overviewHeading),
        featuresLabel: trimL(draft.detailLabels.featuresLabel),
        breadcrumbHome: trimL(draft.detailLabels.breadcrumbHome),
        breadcrumbServices: trimL(draft.detailLabels.breadcrumbServices),
      },
      seo: {
        metaTitle: trimL(draft.seo.metaTitle),
        metaDescription: trimL(draft.seo.metaDescription),
        ogTitle: trimL(draft.seo.ogTitle),
        ogDescription: trimL(draft.seo.ogDescription),
      },
    }

    try {
      await save({ data, files: files as ServicesContentFiles }).unwrap()
      toast.success('Services content saved')
      setFiles({})
      setPickerKey((k) => k + 1)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Unable to save services content')
    }
  }

  const { home, page, detailLabels, seo } = draft
  const hasPending = Object.values(files).some(Boolean)

  return (
    <form onSubmit={submit} className="card mb-4">
      <div className="card-header">
        <h5 className="mb-1">Services page content</h5>
        <small className="text-muted">
          Text for the home page "Our Services" section, the Services page banner and the words shared by every service page.
          {!content && ' Nothing is saved yet: fill in every required field once to create it.'}
        </small>
      </div>

      <div className="card-body">
        <Section title="Home page – Our Services section">
          <LocalizedField
            label="Small label"
            required
            value={home.label}
            onChange={(v) => setDraft({ ...draft, home: { ...home, label: v } })}
            disabled={isLoading}
            placeholder="Our Services"
          />
          <LocalizedField
            label="Title"
            required
            value={home.title}
            onChange={(v) => setDraft({ ...draft, home: { ...home, title: v } })}
            disabled={isLoading}
            placeholder="Solutions for every corner"
          />
          <LocalizedField
            label="Description"
            required
            rows={3}
            value={home.description}
            onChange={(v) => setDraft({ ...draft, home: { ...home, description: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="Side description (right column)"
            required
            rows={4}
            value={home.sideDescription}
            onChange={(v) => setDraft({ ...draft, home: { ...home, sideDescription: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="'Previous' button label"
            value={home.prevLabel}
            onChange={(v) => setDraft({ ...draft, home: { ...home, prevLabel: v } })}
            disabled={isLoading}
            placeholder="Previous services"
          />
          <LocalizedField
            label="'Next' button label"
            value={home.nextLabel}
            onChange={(v) => setDraft({ ...draft, home: { ...home, nextLabel: v } })}
            disabled={isLoading}
            placeholder="Next services"
          />
          <LocalizedField
            label="Slide dot label"
            value={home.slideLabel}
            onChange={(v) => setDraft({ ...draft, home: { ...home, slideLabel: v } })}
            disabled={isLoading}
            placeholder="Go to slide"
          />
        </Section>

        <Section title="Services page banner">
          <LocalizedField
            label="Small line above the title"
            required
            value={page.eyebrow}
            onChange={(v) => setDraft({ ...draft, page: { ...page, eyebrow: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="Title"
            required
            value={page.title}
            onChange={(v) => setDraft({ ...draft, page: { ...page, title: v } })}
            disabled={isLoading}
            placeholder="Solutions for every"
          />
          <LocalizedField
            label="Highlighted word"
            required
            value={page.accent}
            onChange={(v) => setDraft({ ...draft, page: { ...page, accent: v } })}
            disabled={isLoading}
            placeholder="corner"
          />
          <LocalizedField
            label="Breadcrumb: Home"
            required
            value={page.homeLabel}
            onChange={(v) => setDraft({ ...draft, page: { ...page, homeLabel: v } })}
            disabled={isLoading}
            placeholder="Home"
          />
          <LocalizedField
            label="Breadcrumb: this page"
            required
            value={page.currentLabel}
            onChange={(v) => setDraft({ ...draft, page: { ...page, currentLabel: v } })}
            disabled={isLoading}
            placeholder="Our Services"
          />
          <MediaField
            label="Banner background image"
            field="pageImage"
            current={content?.page?.image}
            files={files}
            setFile={setFile}
            disabled={isLoading}
            pickerKey={String(pickerKey)}
          />
        </Section>

        <Section title="Words used on every service page">
          <LocalizedField
            label="Overview heading"
            required
            value={detailLabels.overviewHeading}
            onChange={(v) => setDraft({ ...draft, detailLabels: { ...detailLabels, overviewHeading: v } })}
            disabled={isLoading}
            placeholder="Overview"
          />
          <LocalizedField
            label="Features label"
            required
            value={detailLabels.featuresLabel}
            onChange={(v) => setDraft({ ...draft, detailLabels: { ...detailLabels, featuresLabel: v } })}
            disabled={isLoading}
            placeholder="Features"
          />
          <LocalizedField
            label="Breadcrumb: Home"
            required
            value={detailLabels.breadcrumbHome}
            onChange={(v) => setDraft({ ...draft, detailLabels: { ...detailLabels, breadcrumbHome: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="Breadcrumb: Our Services"
            required
            value={detailLabels.breadcrumbServices}
            onChange={(v) => setDraft({ ...draft, detailLabels: { ...detailLabels, breadcrumbServices: v } })}
            disabled={isLoading}
          />
        </Section>

        <Section title="Services page – search engines & sharing">
          <LocalizedField
            label="Meta title"
            value={seo.metaTitle}
            onChange={(v) => setDraft({ ...draft, seo: { ...seo, metaTitle: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="Meta description"
            rows={3}
            value={seo.metaDescription}
            onChange={(v) => setDraft({ ...draft, seo: { ...seo, metaDescription: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="Share title"
            value={seo.ogTitle}
            onChange={(v) => setDraft({ ...draft, seo: { ...seo, ogTitle: v } })}
            disabled={isLoading}
          />
          <LocalizedField
            label="Share description"
            rows={3}
            value={seo.ogDescription}
            onChange={(v) => setDraft({ ...draft, seo: { ...seo, ogDescription: v } })}
            disabled={isLoading}
          />
          <MediaField
            label="Share image"
            field="seoImage"
            current={content?.seo?.ogImage}
            files={files}
            setFile={setFile}
            disabled={isLoading}
            pickerKey={String(pickerKey)}
          />
        </Section>
      </div>

      <div className="card-footer">
        <div className="d-grid d-sm-flex justify-content-sm-end gap-2">
          <button type="button" className="btn btn-light" onClick={reset} disabled={isLoading}>
            Reset
          </button>

          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Saving...' : hasPending ? 'Save content and images' : 'Save content'}
          </button>
        </div>
      </div>
    </form>
  )
}

/* -------------------------------------------------------------------------- */
/*  Loader                                                                    */
/* -------------------------------------------------------------------------- */

const ContentEditor = () => {
  const { data: content, isLoading, isError, refetch } = useGetServicesContentQuery()

  if (isLoading) return <div className="card card-body mb-4 text-muted">Loading services content...</div>

  if (isError || content === undefined) {
    return (
      <div className="card card-body mb-4">
        <p className="text-danger mb-2">Could not load the services content.</p>
        <div>
          <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  // key resets the form to the saved values after every successful save
  return <ContentForm key={content?.updatedAt ?? 'new'} content={content} />
}

export default ContentEditor
