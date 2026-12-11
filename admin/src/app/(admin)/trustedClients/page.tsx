/* eslint-disable @next/next/no-img-element */
'use client'

import React from 'react'
import { useGetTrustedClientsQuery } from '@/store/trustedClientsApi'
import type { Localized } from '@/store/trustedClientsApi'
import EditTrustedClientsDrawer from './editTrustedClients'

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

const TrustedClientsPage = () => {
  const { data, isLoading, isError, refetch } = useGetTrustedClientsQuery()

  if (isLoading) return <div className="p-3 text-muted">Loading...</div>

  if (isError || !data) {
    return (
      <div className="p-3">
        <p className="text-danger mb-2">Could not load the clients strip.</p>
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
        <h5 className="fw-bold mb-0">Trusted Clients</h5>
        <EditTrustedClientsDrawer item={data} />
      </div>

      <div className="row g-4">
        {/* TEXT */}
        <div className="col-lg-5">
          <div className="card">
            <div className="card-body">
              <Label>Heading</Label>
              <Pair value={data.trustedLabel} className="fw-semibold" />

              <Label>Highlighted number</Label>
              <Pair value={data.count} className="fw-semibold text-primary" />

              <Label>After the number</Label>
              <Pair value={data.countLabel} />

              <Label>Link text</Label>
              <Pair value={data.linkLabel} />

              <Label>Link</Label>
              <div className="small">{data.linkHref}</div>
            </div>
          </div>
        </div>

        {/* LOGOS */}
        <div className="col-lg-7">
          <div className="card">
            <div className="card-body">
              <Label>Logos ({data.logos.length})</Label>

              {data.logos.length === 0 && <div className="small text-muted">No logos uploaded yet</div>}

              <div className="d-flex flex-wrap gap-2">
                {data.logos.map((logo) => (
                  <div
                    key={logo.publicId}
                    className="border rounded d-flex align-items-center justify-content-center bg-white"
                    style={{ width: 120, height: 70, padding: 6 }}>
                    <img src={logo.url} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrustedClientsPage
