/* eslint-disable @next/next/no-img-element */
'use client'

import React from 'react'
import { useGetHomeFaqQuery } from '@/store/homeFaqApi'
import type { Localized } from '@/store/homeFaqApi'
import EditHomeFaqDrawer from './faqDrawer'
// Shows the English and Arabic value of one field, one under the other
const Pair = ({ value, className = '' }: { value: Localized; className?: string }) => (
  <>
    <div className={className} dir="ltr" lang="en">
      {value.en}
    </div>
    <div className={className} dir="rtl" lang="ar">
      {value.ar}
    </div>
  </>
)

const Label = ({ children }: { children: React.ReactNode }) => <div className="small text-uppercase text-muted fw-semibold mt-3 mb-2">{children}</div>

const HomeFaqPage = () => {
  const { data, isLoading, isError, refetch } = useGetHomeFaqQuery()

  if (isLoading) return <div className="p-3 text-muted">Loading...</div>

  if (isError || !data) {
    return (
      <div className="p-3">
        <p className="text-danger mb-2">Could not load the FAQ section.</p>
        <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )
  }

  const { video } = data

  return (
    <div className="p-3">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">Home FAQ</h5>
        <EditHomeFaqDrawer item={data} />
      </div>

      <div className="row g-4">
        {/* SECTION TEXT + VIDEO */}
        <div className="col-lg-5">
          <div className="card mb-4">
            <div className="card-body">
              <Label>Small heading</Label>
              <Pair value={data.label} className="fw-semibold" />

              <Label>Title</Label>
              <Pair value={data.title} className="fw-bold" />

              <Label>Description</Label>
              <Pair value={data.description} className="small" />

              <Label>Tabs label (screen readers)</Label>
              <Pair value={data.tabsLabel} className="small" />
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <Label>Video</Label>
              <div className="small mb-2">
                English video id: <strong>{video.youtubeId.en}</strong>
                <br />
                Arabic video id: <strong>{video.youtubeId.ar}</strong>
              </div>

              <div className="d-flex flex-wrap gap-2 mb-2">
                {(['en', 'ar'] as const).map((code) => (
                  <div key={code}>
                    <div className="small text-muted">{code === 'en' ? 'English poster' : 'Arabic poster'}</div>
                    {video.poster[code][0] ? (
                      <img src={video.poster[code][0].url} alt="" style={{ width: 140, height: 90, objectFit: 'cover', borderRadius: 8 }} />
                    ) : (
                      <div className="small text-muted">None (default image is used)</div>
                    )}
                  </div>
                ))}
              </div>

              <Label>Label above caption</Label>
              <Pair value={video.introLabel} className="small" />
              <Label>Caption</Label>
              <Pair value={video.caption} className="small fw-semibold" />
              <Label>Play button label</Label>
              <Pair value={video.playLabel} className="small" />
            </div>
          </div>
        </div>

        {/* CATEGORIES */}
        <div className="col-lg-7">
          <div className="card">
            <div className="card-body">
              <Label>Categories ({data.categories.length})</Label>

              {data.categories.length === 0 && <div className="small text-muted">No categories yet</div>}

              {data.categories.map((c, ci) => (
                <div className="border rounded p-2 mb-3" key={c._id ?? ci}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <Pair value={c.name} className="fw-semibold" />
                    </div>
                    {!c.isActive && <span className="badge bg-secondary">Hidden</span>}
                  </div>

                  <div className="small text-muted mt-2 mb-1">Questions ({c.questions.length})</div>
                  {c.questions.map((x, qi) => (
                    <div className="border-top pt-2 mt-2" key={x._id ?? qi}>
                      <div className="d-flex justify-content-between">
                        <div className="flex-grow-1">
                          <Pair value={x.question} className="small fw-semibold" />
                          <Pair value={x.answer} className="small text-muted" />
                        </div>
                        {!x.isActive && <span className="badge bg-secondary align-self-start">Hidden</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomeFaqPage
