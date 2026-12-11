/* eslint-disable @next/next/no-img-element */
'use client'

import React from 'react'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { useGetAdminServicesQuery, useDeleteServiceMutation, useUpdateServiceMutation } from '@/store/servicesApi'
import type { IService } from '@/store/servicesApi'

import ServiceDrawer from './serviceDrawer'
import { canPreview } from './mediaPicker'

const ServicesTable = () => {
  const { data: services, isLoading, isError, refetch } = useGetAdminServicesQuery()

  const [deleteService, { isLoading: deleting }] = useDeleteServiceMutation()
  const [updateService, { isLoading: updating }] = useUpdateServiceMutation()

  const nextOrder = (services?.reduce((max, s) => Math.max(max, s.order), 0) ?? 0) + 1

  const remove = async (service: IService) => {
    const name = `${service.card.title.en} ${service.card.tagline.en}`.trim()
    if (!window.confirm(`Delete "${name}"? Its images will be deleted too.`)) return

    try {
      await deleteService(service._id).unwrap()
      toast.success('Service deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Unable to delete service')
    }
  }

  // Only isActive is sent, every other part of the service is left as it is
  const toggleActive = async (service: IService) => {
    try {
      await updateService({ id: service._id, text: { isActive: !service.isActive } }).unwrap()
      toast.success(service.isActive ? 'Service hidden from the website' : 'Service is now visible')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Unable to update service')
    }
  }

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h5 className="mb-1">Services{services ? ` (${services.length})` : ''}</h5>

          <small className="text-muted">Manage English and Arabic service content.</small>
        </div>

        <ServiceDrawer nextOrder={nextOrder} />
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th style={{ width: 60 }}>Order</th>
              <th>Image</th>
              <th>Title (EN)</th>
              <th>Title (AR)</th>
              <th className="d-none d-xl-table-cell">Slug</th>
              <th>Status</th>
              <th className="d-none d-lg-table-cell">Updated</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={8} className="text-center py-4 text-muted">
                  Loading services...
                </td>
              </tr>
            )}

            {!isLoading && (isError || !services) && (
              <tr>
                <td colSpan={8} className="text-center py-4">
                  <p className="text-danger mb-2">Could not load services.</p>

                  <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
                    Try again
                  </button>
                </td>
              </tr>
            )}

            {!isLoading && services && services.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-4 text-muted">
                  No services available. Start by adding your first service.
                </td>
              </tr>
            )}

            {services?.map((service) => {
              const image = service.cardImage.en[0]?.url || service.cardImage.ar[0]?.url

              return (
                <tr key={service._id}>
                  <td>{service.order}</td>

                  <td>
                    {canPreview(image) ? (
                      <img src={image} alt="" width={72} height={48} className="rounded border" style={{ objectFit: 'cover' }} />
                    ) : (
                      <div
                        className="bg-light rounded border d-flex align-items-center justify-content-center text-muted"
                        style={{ width: 72, height: 48 }}>
                        <IconifyIcon icon="solar:gallery-broken" />
                      </div>
                    )}
                  </td>

                  <td style={{ minWidth: 160 }}>
                    <div className="fw-semibold">{service.card.title.en || '—'}</div>
                    <small className="text-muted">{service.card.tagline.en}</small>
                  </td>

                  <td dir="rtl" style={{ minWidth: 160 }}>
                    <div className="fw-semibold">{service.card.title.ar || '—'}</div>
                    <small className="text-muted">{service.card.tagline.ar}</small>
                  </td>

                  <td className="d-none d-xl-table-cell text-muted small">{service.slug}</td>

                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        type="checkbox"
                        role="switch"
                        className="form-check-input"
                        checked={service.isActive}
                        disabled={updating}
                        onChange={() => toggleActive(service)}
                        title={service.isActive ? 'Visible on website' : 'Hidden'}
                      />
                      <label className="form-check-label small">{service.isActive ? 'Visible' : 'Hidden'}</label>
                    </div>
                  </td>

                  <td className="d-none d-lg-table-cell text-muted small">{service.updatedAt?.slice(0, 10) || '—'}</td>

                  <td className="text-end">
                    {/* text-start: the drawer renders inside this cell and would otherwise inherit text-end */}
                    <div className="d-inline-flex gap-2 text-start">
                      <ServiceDrawer service={service} />

                      <button type="button" className="btn btn-soft-danger" disabled={deleting} onClick={() => remove(service)}>
                        <IconifyIcon icon="solar:trash-bin-trash-broken" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const ServiceAdminPage = () => {
  return (
    <div className="container-fluid py-3">
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Services Management</h4>

        <small className="text-muted">
          Manage every service page in English and Arabic: cards, hero, overview, systems, benefits, areas, FAQ and SEO.
        </small>
      </div>

      <ServicesTable />
    </div>
  )
}

export default ServiceAdminPage
