'use client'

import React from 'react'
import { useGetWorkProcessQuery } from '@/store/workProcessApi'
import type { Localized } from '@/store/workProcessApi'
import EditWorkProcessDrawer from './editWorkProcess'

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

const WorkProcessPage = () => {
  const { data, isLoading, isError, refetch } = useGetWorkProcessQuery()

  if (isLoading) return <div className="p-3 text-muted">Loading...</div>

  if (isError || !data) {
    return (
      <div className="p-3">
        <p className="text-danger mb-2">Could not load the work process section.</p>
        <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="p-3">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">Work Process</h5>
        <EditWorkProcessDrawer item={data} />
      </div>

      <div className="row g-4">
        {/* TEXT */}
        <div className="col-lg-5">
          <div className="card">
            <div className="card-body">
              <Label>Small heading</Label>
              <Pair value={data.label} className="fw-semibold" />

              <Label>Background word</Label>
              <Pair value={data.watermark} />

              <Label>Title</Label>
              <Pair value={data.title} className="fw-bold" />

              <Label>Description</Label>
              <Pair value={data.description} className="small" />

              <Label>Step word</Label>
              <Pair value={data.stepLabel} />
            </div>
          </div>
        </div>

        {/* STEPS */}
        <div className="col-lg-7">
          <div className="card">
            <div className="card-body">
              <Label>Steps ({data.steps.length})</Label>

              {data.steps.map((s, i) => (
                <div className="border rounded p-2 mb-2" key={i}>
                  <div className="small text-muted mb-1">
                    Step {String(i + 1).padStart(2, '0')} · icon: {s.icon}
                  </div>
                  <Pair value={s.title} className="fw-semibold" />
                  <Pair value={s.text} className="small text-muted" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WorkProcessPage
