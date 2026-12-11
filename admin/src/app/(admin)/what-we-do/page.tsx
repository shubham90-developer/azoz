/* eslint-disable @next/next/no-img-element */
'use client'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useGetAdminServicesQuery, useGetServicesSectionQuery, useDeleteServiceMutation } from '@/store/servicesApi'
import ServiceDrawer, { preview, errorText } from './service'

export default function ServicesAdminPage() {
  const { data: services = [], isLoading, isError, refetch } = useGetAdminServicesQuery()
  const section = useGetServicesSectionQuery()
  const [remove, { isLoading: deleting }] = useDeleteServiceMutation()
  const missing = (section.error as { status?: number } | undefined)?.status === 404
  if (isLoading || section.isLoading) return <div className="p-3 text-muted">Loading...</div>
  if (isError || (section.isError && !missing))
    return (
      <div className="p-3">
        <p className="text-danger">Could not load content.</p>
        <button
          className="btn btn-light"
          onClick={() => {
            refetch()
            section.refetch()
          }}>
          Try again
        </button>
      </div>
    )
  const nextOrder = services.length ? Math.max(...services.map((s) => s.order)) + 1 : 0
  async function deleteItem(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"?`)) return
    try {
      await remove(id).unwrap()
      toast.success('Service deleted')
    } catch (e) {
      toast.error(errorText(e))
    }
  }
  return (
    <div className="p-3">
      <h5 className="fw-bold mb-3">Our Services</h5>
      <div className="card mb-4">
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h6 className="fw-bold">Section heading</h6>
            <div className="text-muted small">Home page and services listing content</div>
          </div>
          <ServiceDrawer section={section.data ?? {}} />
        </div>
      </div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h6 className="fw-bold mb-0">Services ({services.length})</h6>
        <ServiceDrawer nextOrder={nextOrder} />
      </div>
      <div className="list-group">
        {services.map((s) => {
          const thumb = s.card.image.en.url || s.card.image.ar.url
          return (
            <div key={s._id} className="list-group-item d-flex align-items-center flex-wrap gap-3">
              {thumb ? (
                <img src={preview(thumb)} alt="" width={48} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} />
              ) : (
                <div className="bg-light rounded" style={{ width: 48, height: 48 }} />
              )}
              <div className="flex-grow-1" style={{ minWidth: 120 }}>
                <div className="fw-semibold">{s.card.title.en}</div>
                <div className="small text-muted" lang="ar" dir="rtl">
                  {s.card.title.ar}
                </div>
                <div className="small text-muted">
                  Order {s.order} · {s.isActive ? 'Active' : 'Inactive'} · Home: {s.showOnHome ? 'Yes' : 'No'}
                </div>
              </div>
              <ServiceDrawer service={s} nextOrder={nextOrder} />
              <button
                type="button"
                className="btn btn-soft-danger"
                disabled={deleting}
                onClick={() => deleteItem(s._id, s.card.title.en)}
                aria-label="Delete service">
                <IconifyIcon icon="solar:trash-bin-trash-broken" />
              </button>
            </div>
          )
        })}
        {!services.length && <div className="text-muted p-3">No services found.</div>}
      </div>
    </div>
  )
}
