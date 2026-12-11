/* eslint-disable @next/next/no-img-element */
'use client'

import React from 'react'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { useDeleteProjectMutation, useGetAdminProjectsQuery, useUpdateProjectMutation } from '@/store/projectsApi'
import type { IProject, ProjectText } from '@/store/projectsApi'

import { canPreview } from '@/app/(admin)/services/serviceDraft'
import ProjectDrawer from './projectsDrawer'
import SectionEditor from './sectionEditor'

type Flag = keyof Pick<ProjectText, 'isActive' | 'isFeatured' | 'showOnHome'>

const FLAG_MESSAGES: Record<Flag, [string, string]> = {
  // [turned on, turned off]
  isActive: ['Project is now visible', 'Project hidden from the website'],
  isFeatured: ['Project is now the large tile', 'Project is a normal tile again'],
  showOnHome: ['Project added to the home page', 'Project removed from the home page'],
}

const ProjectsTable = () => {
  const { data: projects, isLoading, isError, refetch } = useGetAdminProjectsQuery()

  const [deleteProject, { isLoading: deleting }] = useDeleteProjectMutation()
  const [updateProject, { isLoading: updating }] = useUpdateProjectMutation()

  const nextOrder = (projects?.reduce((max, p) => Math.max(max, p.order), -1) ?? -1) + 1
  const homeCount = projects?.filter((p) => p.isActive && p.showOnHome).length ?? 0

  const remove = async (project: IProject) => {
    if (!window.confirm(`Delete "${project.title.en}"? Its images will be deleted too.`)) return
    try {
      await deleteProject(project._id).unwrap()
      toast.success('Project deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Unable to delete project')
    }
  }

  // Only this one flag is sent, every other part of the project is left as it is
  const toggle = async (project: IProject, flag: Flag) => {
    const next = !project[flag]
    try {
      await updateProject({ id: project._id, text: { [flag]: next } }).unwrap()
      toast.success(FLAG_MESSAGES[flag][next ? 0 : 1])
    } catch (error: any) {
      toast.error(error?.data?.message || 'Unable to update project')
    }
  }

  const FlagSwitch = (project: IProject, flag: Flag, on: string, off: string) => (
    <div className="form-check form-switch mb-0">
      <input
        type="checkbox"
        role="switch"
        className="form-check-input"
        checked={Boolean(project[flag])}
        disabled={updating}
        onChange={() => toggle(project, flag)}
      />
      <label className="form-check-label small">{project[flag] ? on : off}</label>
    </div>
  )

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h5 className="mb-1">Projects{projects ? ` (${projects.length})` : ''}</h5>
          <small className="text-muted">Manage English and Arabic project content. {homeCount} visible project(s) on the home page.</small>
        </div>

        <ProjectDrawer nextOrder={nextOrder} />
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th style={{ width: 60 }}>Order</th>
              <th>Image</th>
              <th>Title (EN)</th>
              <th>Title (AR)</th>
              <th className="d-none d-xl-table-cell">Tabs</th>
              <th>Status</th>
              <th className="d-none d-md-table-cell">Large tile</th>
              <th className="d-none d-md-table-cell">Home page</th>
              <th className="d-none d-lg-table-cell">Updated</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={10} className="text-center py-4 text-muted">
                  Loading projects...
                </td>
              </tr>
            )}

            {!isLoading && (isError || !projects) && (
              <tr>
                <td colSpan={10} className="text-center py-4">
                  <p className="text-danger mb-2">Could not load projects.</p>
                  <button type="button" className="btn btn-sm btn-light" onClick={() => refetch()}>
                    Try again
                  </button>
                </td>
              </tr>
            )}

            {!isLoading && projects && projects.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center py-4 text-muted">
                  No projects yet. Start by adding your first project.
                </td>
              </tr>
            )}

            {projects?.map((project) => {
              const image = project.cardImage.en[0]?.url || project.cardImage.ar[0]?.url

              return (
                <tr key={project._id}>
                  <td>{project.order}</td>

                  <td>
                    {canPreview(image) ? (
                      <img src={image} alt="" width={72} height={48} className="rounded border" style={{ objectFit: 'cover' }} />
                    ) : (
                      <div
                        className="bg-light rounded border d-flex align-items-center justify-content-center text-muted"
                        style={{ width: 72, height: 48 }}
                        title={image || 'No image'}>
                        <IconifyIcon icon="solar:gallery-broken" />
                      </div>
                    )}
                  </td>

                  <td style={{ minWidth: 160 }}>
                    <div className="fw-semibold">{project.title.en || '—'}</div>
                    <small className="text-muted">{project.slug}</small>
                  </td>

                  <td dir="rtl" style={{ minWidth: 160 }}>
                    <div className="fw-semibold">{project.title.ar || '—'}</div>
                  </td>

                  <td className="d-none d-xl-table-cell small text-muted">{project.tabs.map((t) => t.label.en).join(', ') || '—'}</td>

                  <td>{FlagSwitch(project, 'isActive', 'Visible', 'Hidden')}</td>
                  <td className="d-none d-md-table-cell">{FlagSwitch(project, 'isFeatured', 'Large', 'Normal')}</td>
                  <td className="d-none d-md-table-cell">{FlagSwitch(project, 'showOnHome', 'Shown', 'No')}</td>

                  <td className="d-none d-lg-table-cell text-muted small">{project.updatedAt?.slice(0, 10) || '—'}</td>

                  <td className="text-end">
                    {/* text-start: the drawer renders inside this cell and would otherwise inherit text-end */}
                    <div className="d-inline-flex gap-2 text-start">
                      <ProjectDrawer project={project} />
                      <button type="button" className="btn btn-soft-danger" disabled={deleting} onClick={() => remove(project)} title="Delete">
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

const ProjectsAdminPage = () => (
  <div className="container-fluid py-3">
    <div className="mb-4">
      <h4 className="fw-bold mb-1">Projects Management</h4>
      <small className="text-muted">
        Manage every project in English and Arabic: grid tiles, detail tabs, galleries, specifications, quote banner and SEO.
      </small>
    </div>

    <SectionEditor />
    <ProjectsTable />
  </div>
)

export default ProjectsAdminPage
