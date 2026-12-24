'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useSelector } from 'react-redux'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { toast } from 'react-toastify'
import type { RootState } from '@/store'
import { useGetAdminCareersContentQuery } from '@/store/careersContentApi'
import {
  CAREER_APPLICATION_STATUSES,
  useGetCareerApplicationsQuery,
  useGetCareerApplicationQuery,
  useUpdateCareerApplicationStatusMutation,
  useDeleteCareerApplicationMutation,
  useDownloadCareerResumeMutation,
  type CareerApplication,
  type CareerApplicationStatus,
} from '@/store/careerApplicationsApi'

const STATUS_LABELS: Record<CareerApplicationStatus, string> = {
  pending: 'Pending',
  reviewing: 'Reviewing',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
  hired: 'Hired',
}

const STATUS_COLORS: Record<CareerApplicationStatus, string> = {
  pending: 'bg-warning-subtle text-warning-emphasis',
  reviewing: 'bg-info-subtle text-info-emphasis',
  shortlisted: 'bg-primary-subtle text-primary-emphasis',
  rejected: 'bg-danger-subtle text-danger-emphasis',
  hired: 'bg-success-subtle text-success-emphasis',
}

const errorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null) {
    const e = error as { data?: { message?: unknown }; message?: unknown; error?: unknown }
    if (typeof e.data?.message === 'string') return e.data.message
    if (typeof e.message === 'string') return e.message
    if (typeof e.error === 'string') return e.error
  }
  return fallback
}

const formatDate = (value: string) => {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

const formatBytes = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  return Math.max(1, Math.ceil(bytes / 1024)) + ' KB'
}

const jobName = (item: CareerApplication) => item.position?.en || item.position?.ar || item.careerSlug

export default function CareerApplicationsPage() {
  const token = useSelector((state: RootState) => state.auth.token)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CareerApplicationStatus | 'all'>('all')
  const [careerId, setCareerId] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [nextStatus, setNextStatus] = useState<CareerApplicationStatus | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const {
    currentData: result,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCareerApplicationsQuery(
    {
      page,
      limit,
      ...(status !== 'all' ? { status } : {}),
      ...(careerId ? { careerId } : {}),
      ...(search ? { search } : {}),
    },
    { skip: !token, refetchOnMountOrArgChange: true },
  )

  // The existing Careers module supplies the job filter, including draft jobs.
  const { data: jobs = [], isError: jobsError } = useGetAdminCareersContentQuery(undefined, { skip: !token })
  const {
    currentData: selected,
    isFetching: detailFetching,
    isError: detailError,
    error: detailQueryError,
    refetch: refetchDetail,
  } = useGetCareerApplicationQuery(selectedId || '', {
    skip: !selectedId || !token,
    refetchOnMountOrArgChange: true,
  })

  const [updateStatus, { isLoading: updating }] = useUpdateCareerApplicationStatusMutation()
  const [deleteRecord, { isLoading: deleting }] = useDeleteCareerApplicationMutation()
  const [downloadResume] = useDownloadCareerResumeMutation()

  const items = result?.items ?? []
  const total = result?.pagination.total ?? 0
  const totalPages = result?.pagination.totalPages ?? 0
  const busy = updating || deleting || downloadingId !== null

  // If a deletion/status change empties the last page, move to a valid page.
  useEffect(() => {
    if (result && page > Math.max(1, result.pagination.totalPages)) {
      setPage(Math.max(1, result.pagination.totalPages))
    }
  }, [result, page])

  const applySearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearch('')
    setStatus('all')
    setCareerId('')
    setPage(1)
  }

  const openDetails = (item: CareerApplication) => {
    setNextStatus(null)
    setSelectedId(item._id)
  }

  const closeDetails = () => {
    setSelectedId(null)
    setNextStatus(null)
  }

  const saveStatus = async () => {
    if (!selected || !nextStatus || nextStatus === selected.status || busy) return
    try {
      await updateStatus({ id: selected._id, status: nextStatus }).unwrap()
      setNextStatus(null)
      toast.success('Application status updated.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to update application status.'))
    }
  }

  const download = async (item: CareerApplication) => {
    if (!item.resume?.fileName || busy) return
    setDownloadingId(item._id)
    try {
      await downloadResume({ id: item._id, fileName: item.resume.fileName }).unwrap()
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to download resume.'))
    } finally {
      setDownloadingId(null)
    }
  }

  const remove = async (item: CareerApplication) => {
    if (busy || !window.confirm('Permanently delete this application and its resume? This cannot be undone.')) return

    try {
      await deleteRecord(item._id).unwrap()
      if (selectedId === item._id) closeDetails()
      toast.success('Application deleted.')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to delete application.'))
    }
  }

  if (!token) return <div className="p-3 text-muted">Sign in to view career applications.</div>

  return (
    <div className="p-2 p-md-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h4 className="mb-1">Career Applications</h4>
          <p className="text-muted mb-0">Review job applications, download resumes and manage applicant statuses.</p>
        </div>
        <button type="button" className="btn btn-outline-secondary" disabled={isFetching || busy} onClick={() => void refetch()}>
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
            <span className="fw-semibold">{result ? `${total} application${total === 1 ? '' : 's'}` : 'Applications'}</span>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <form className="d-flex gap-2 flex-wrap" onSubmit={applySearch}>
              <input
                className="form-control"
                style={{ width: 240, maxWidth: '100%' }}
                placeholder="Name, email, phone or job"
                aria-label="Search applications"
                maxLength={120}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
            <select
              className="form-select"
              style={{ width: 170 }}
              aria-label="Filter by application status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as CareerApplicationStatus | 'all')
                setPage(1)
              }}>
              <option value="all">All statuses</option>
              {CAREER_APPLICATION_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: 220, maxWidth: '100%' }}
              aria-label="Filter by job"
              disabled={jobsError}
              value={careerId}
              onChange={(e) => {
                setCareerId(e.target.value)
                setPage(1)
              }}>
              <option value="">All jobs</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title.en || job.title.ar || job.slug}
                </option>
              ))}
            </select>
          </div>
          {jobsError && <p className="small text-muted mt-2 mb-0">Job filter unavailable. Search by job title instead.</p>}
        </div>

        {isError && (
          <div className="alert alert-danger mx-3 mt-3 mb-0" role="alert">
            {errorMessage(error, 'Unable to load career applications.')}
            <button type="button" className="btn btn-sm btn-outline-danger ms-2" disabled={isFetching} onClick={() => void refetch()}>
              Retry
            </button>
          </div>
        )}

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Applicant</th>
                <th scope="col">Position</th>
                <th scope="col">Applied on</th>
                <th scope="col">Resume</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {(isLoading || (isFetching && !result)) && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-5">
                    Loading applications…
                  </td>
                </tr>
              )}
              {!isFetching && !isLoading && !isError && items.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-5">
                    {search || status !== 'all' || careerId ? 'No applications match these filters.' : 'No applications received yet.'}
                  </td>
                </tr>
              )}
              {items.map((item) => (
                <tr key={item._id}>
                  <td style={{ minWidth: 200 }}>
                    <div className="fw-semibold text-break">{item.name}</div>
                    <div className="small text-muted text-break">{item.email}</div>
                    <div className="small text-muted">{item.phone}</div>
                  </td>
                  <td style={{ minWidth: 170 }}>
                    <div className="fw-semibold">{jobName(item)}</div>
                    {item.position?.ar && (
                      <div className="small text-muted" lang="ar" dir="rtl">
                        {item.position.ar}
                      </div>
                    )}
                  </td>
                  <td className="text-nowrap small">{formatDate(item.createdAt)}</td>
                  <td style={{ minWidth: 140 }}>
                    {item.resume?.fileName ? (
                      <>
                        <div className="small text-break">{item.resume.fileName}</div>
                        <div className="small text-muted">{formatBytes(item.resume.size)}</div>
                      </>
                    ) : (
                      <span className="small text-muted">Unavailable</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${STATUS_COLORS[item.status] ?? 'bg-secondary'}`}>{STATUS_LABELS[item.status] ?? item.status}</span>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap justify-content-end gap-2" style={{ minWidth: 220 }}>
                      <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy} onClick={() => openDetails(item)}>
                        View
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        disabled={busy || !item.resume?.fileName}
                        onClick={() => void download(item)}>
                        {downloadingId === item._id ? 'Downloading…' : 'Resume'}
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => void remove(item)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-footer d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2">
            <span className="text-muted small">Rows per page</span>
            <select
              className="form-select form-select-sm"
              style={{ width: 75 }}
              aria-label="Rows per page"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value))
                setPage(1)
              }}>
              {[10, 20, 50, 100].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Previous
            </button>
            <span className="small text-muted">
              Page {totalPages ? page : 0} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </div>
      </div>

      <Offcanvas show={selectedId !== null} placement="end" onHide={closeDetails} style={{ width: 'min(520px, 100vw)' }}>
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title>Application Details</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {detailFetching && !selected && (
            <p role="status" className="text-muted">
              Loading application…
            </p>
          )}
          {detailError && (
            <div className="alert alert-danger" role="alert">
              {errorMessage(detailQueryError, 'Unable to load application.')}
              <button type="button" className="btn btn-sm btn-outline-danger ms-2" disabled={detailFetching} onClick={() => void refetchDetail()}>
                Retry
              </button>
            </div>
          )}
          {selected && (
            <>
              <div className="mb-4">
                <h5 className="mb-1 text-break">{selected.name}</h5>
                <p className="text-muted mb-2">{jobName(selected)}</p>
                <span className={`badge ${STATUS_COLORS[selected.status] ?? 'bg-secondary'}`}>
                  {STATUS_LABELS[selected.status] ?? selected.status}
                </span>
              </div>

              <dl className="row gy-2 small">
                <dt className="col-4 text-muted">Email</dt>
                <dd className="col-8 text-break">{selected.email}</dd>
                <dt className="col-4 text-muted">Phone</dt>
                <dd className="col-8 text-break">{selected.phone}</dd>
                <dt className="col-4 text-muted">Job</dt>
                <dd className="col-8 text-break">{jobName(selected)}</dd>
                <dt className="col-4 text-muted">Applied on</dt>
                <dd className="col-8">{formatDate(selected.createdAt)}</dd>
                <dt className="col-4 text-muted">Updated on</dt>
                <dd className="col-8">{formatDate(selected.updatedAt)}</dd>
              </dl>

              <div className="border rounded p-3 mb-4">
                <h6 className="mb-2">Cover letter</h6>
                <p className="text-muted mb-0 text-break" style={{ whiteSpace: 'pre-wrap' }}>
                  {selected.message || 'No cover letter provided.'}
                </p>
              </div>

              <div className="border rounded p-3 mb-4">
                <h6 className="mb-2">Resume</h6>
                <div className="text-break small">{selected.resume?.fileName || 'Unavailable'}</div>
                {selected.resume && <div className="small text-muted mb-3">{formatBytes(selected.resume.size)}</div>}
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  disabled={busy || !selected.resume?.fileName}
                  onClick={() => void download(selected)}>
                  {downloadingId === selected._id ? 'Downloading…' : 'Download resume'}
                </button>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold" htmlFor="application-status">
                  Application status
                </label>
                <select
                  id="application-status"
                  className="form-select"
                  value={nextStatus ?? selected.status}
                  disabled={busy}
                  onChange={(e) => setNextStatus(e.target.value as CareerApplicationStatus)}>
                  {CAREER_APPLICATION_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {STATUS_LABELS[value]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary mt-3"
                  disabled={busy || !nextStatus || nextStatus === selected.status}
                  onClick={() => void saveStatus()}>
                  {updating ? 'Saving…' : 'Save status'}
                </button>
              </div>
              <div className="border-top pt-3">
                <button type="button" className="btn btn-outline-danger" disabled={busy} onClick={() => void remove(selected)}>
                  {deleting ? 'Deleting…' : 'Delete application'}
                </button>
              </div>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  )
}
