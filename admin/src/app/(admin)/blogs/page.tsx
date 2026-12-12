'use client'

import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import PageTItle from '@/components/PageTItle'
import FieldDrawer from './fieldDrawer'
import InsightDrawer from './insightDrawer'
import { FIELD_TYPE_LABELS, FILTERABLE_TYPES, formatCell, getErrorMessage, isScheduled, tableColumns } from './utils'
import {
  useDeleteDynamicFieldMutation,
  useDeleteDynamicInsightMutation,
  useGetDynamicFieldsQuery,
  useGetDynamicInsightsQuery,
  useUpdateDynamicFieldMutation,
  type DynamicField,
  type DynamicInsight,
  type DynamicInsightQuery,
  type DynamicStatus,
} from '@/store/insightsApi'

type Tab = 'insights' | 'fields'
type FilterValue = string | number | boolean | string[]

const PAGE_SIZE = 12

// Waits until the user stops typing before searching
const useDebounced = <T,>(value: T, ms = 300) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return debounced
}

const DynamicInsightsPage = () => {
  const [tab, setTab] = useState<Tab>('insights')
  const fieldsQuery = useGetDynamicFieldsQuery()
  const fields = fieldsQuery.data ?? []
  const activeFields = fields.filter((f) => f.active)

  return (
    <div className="container-fluid py-4">
      <PageTItle title="Dynamic Insights" />
      <h4>Dynamic Insights</h4>

      <div className="d-flex gap-2 flex-wrap my-4">
        {(['insights', 'fields'] as const).map((k) => (
          <button key={k} className={`btn ${tab === k ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab(k)}>
            {k === 'insights' ? 'Insights' : 'Fields'}
          </button>
        ))}
      </div>

      {fieldsQuery.isLoading ? (
        <p>Loading...</p>
      ) : fieldsQuery.isError ? (
        <button className="btn btn-primary" onClick={() => fieldsQuery.refetch()}>
          Retry
        </button>
      ) : tab === 'insights' ? (
        <InsightsTab fields={activeFields} onManageFields={() => setTab('fields')} />
      ) : (
        <FieldsTab fields={fields} />
      )}
    </div>
  )
}

export default DynamicInsightsPage

/* ================================================================== */
/*  Insights tab                                                      */
/* ================================================================== */

const InsightsTab = ({ fields, onManageFields }: { fields: DynamicField[]; onManageFields: () => void }) => {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<'all' | DynamicStatus>('all')
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounced(searchInput)
  const [sortBy, setSortBy] = useState('')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [filters, setFilters] = useState<Record<string, FilterValue>>({})
  // undefined = editor closed, null = new insight, string = editing that id
  const [editing, setEditing] = useState<string | null | undefined>(undefined)
  const [deleteInsight, deleting] = useDeleteDynamicInsightMutation()

  const filterFields = fields.filter((f) => f.filterable && FILTERABLE_TYPES.includes(f.type))

  const query: DynamicInsightQuery = {
    page,
    limit: PAGE_SIZE,
    status: status === 'all' ? undefined : status,
    search: search.trim() || undefined,
    sortBy: sortBy || undefined,
    sortOrder,
    filters: Object.keys(filters).length ? filters : undefined,
  }
  const list = useGetDynamicInsightsQuery(query)
  const items = list.data?.items ?? []
  const totalPages = list.data?.totalPages ?? 1
  const columns = tableColumns(fields, 3)

  // '' clears a filter
  const changeFilter = (key: string, value: FilterValue | '') => {
    setPage(1)
    setFilters((prev) => {
      const next = { ...prev }
      if (value === '') delete next[key]
      else next[key] = value
      return next
    })
  }

  const remove = async (row: DynamicInsight) => {
    if (!confirm('Delete this insight and its images?')) return
    try {
      await deleteInsight(row._id).unwrap()
      toast.success('Deleted successfully')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <>
      {fields.length === 0 && (
        <div className="alert alert-warning d-flex justify-content-between align-items-center">
          <span>No active fields yet. Create the fields this insight needs first.</span>
          <button className="btn btn-sm btn-light" onClick={onManageFields}>
            Go to Fields
          </button>
        </div>
      )}

      {/* ----- toolbar ----- */}
      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-lg-3">
              <label htmlFor="insight-search" className="form-label small text-muted mb-1">
                Search
              </label>
              <input
                id="insight-search"
                className="form-control"
                placeholder="Search text fields"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value)
                  setPage(1)
                }}
              />
            </div>
            <div className="col-lg-2">
              <label htmlFor="insight-status" className="form-label small text-muted mb-1">
                Status
              </label>
              <select
                id="insight-status"
                className="form-select"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as 'all' | DynamicStatus)
                  setPage(1)
                }}>
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div className="col-lg-3">
              <label htmlFor="insight-sort" className="form-label small text-muted mb-1">
                Sort by
              </label>
              <select id="insight-sort" className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="">Default (order, newest)</option>
                <option value="publishedAt">Publish date</option>
                <option value="createdAt">Created</option>
                {filterFields.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label.en}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-lg-2">
              <label htmlFor="insight-sort-order" className="form-label small text-muted mb-1">
                Direction
              </label>
              <select
                id="insight-sort-order"
                className="form-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}>
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
            <div className="col-lg-2 text-lg-end">
              <button className="btn btn-primary w-100" onClick={() => setEditing(null)} disabled={fields.length === 0}>
                Add insight
              </button>
            </div>
          </div>

          {filterFields.length > 0 && (
            <div className="row g-2 mt-1">
              {filterFields.map((f) => (
                <div className="col-lg-3" key={f.key}>
                  <FilterControl field={f} value={filters[f.key]} onChange={(v) => changeFilter(f.key, v)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ----- table ----- */}
      {list.isLoading ? (
        <p>Loading...</p>
      ) : list.isError ? (
        <button className="btn btn-primary" onClick={() => list.refetch()}>
          Retry
        </button>
      ) : (
        <>
          <div className="card table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key}>{c.label.en}</th>
                  ))}
                  <th>Status</th>
                  <th>Publish date</th>
                  <th>Order</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr>
                    <td colSpan={columns.length + 4} className="text-center text-muted py-4">
                      No insights match these filters.
                    </td>
                  </tr>
                )}
                {items.map((row) => (
                  <tr key={row._id}>
                    {columns.map((c) => (
                      <td key={c.key}>{formatCell(c, row[c.key])}</td>
                    ))}
                    <td>
                      <StatusBadge row={row} />
                    </td>
                    <td>{new Date(row.publishedAt).toLocaleDateString('en-GB')}</td>
                    <td>{row.order}</td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-soft-primary me-2" onClick={() => setEditing(row._id)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-soft-danger" disabled={deleting.isLoading} onClick={() => remove(row)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="text-muted small">
              {list.data?.total ?? 0} insight(s) · page {page} of {totalPages}
            </span>
            <div className="btn-group">
              <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {editing !== undefined && <InsightDrawer id={editing} fields={fields} onClose={() => setEditing(undefined)} />}
    </>
  )
}

const StatusBadge = ({ row }: { row: DynamicInsight }) => {
  if (row.status === 'draft') return <span className="badge bg-secondary">Draft</span>
  if (isScheduled(row)) return <span className="badge bg-info text-dark">Scheduled</span>
  return <span className="badge bg-success">Published</span>
}

// One filter control per filterable field. '' means "any".
const FilterControl = ({
  field,
  value,
  onChange,
}: {
  field: DynamicField
  value: FilterValue | undefined
  onChange: (value: FilterValue | '') => void
}) => {
  const id = `filter-${field.key}`
  const label = (
    <label htmlFor={id} className="form-label small text-muted mb-1">
      {field.label.en}
      {field.type === 'multiselect' && ' (contains)'}
    </label>
  )

  if (field.type === 'boolean') {
    return (
      <>
        {label}
        <select
          id={id}
          className="form-select"
          value={value === undefined ? '' : String(value)}
          onChange={(e) => onChange(e.target.value === '' ? '' : e.target.value === 'true')}>
          <option value="">Any</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </>
    )
  }

  if (field.type === 'number') {
    return (
      <>
        {label}
        <input
          id={id}
          type="number"
          className="form-control"
          value={value === undefined ? '' : String(value)}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        />
      </>
    )
  }

  if (field.type === 'select' || field.type === 'multiselect') {
    return (
      <>
        {label}
        <select id={id} className="form-select" value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Any</option>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label.en}
            </option>
          ))}
        </select>
      </>
    )
  }

  return (
    <>
      {label}
      <input id={id} className="form-control" value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)} />
    </>
  )
}

/* ================================================================== */
/*  Fields tab                                                        */
/* ================================================================== */

const FieldsTab = ({ fields }: { fields: DynamicField[] }) => {
  // undefined = closed, null = new field, object = editing that field
  const [editing, setEditing] = useState<DynamicField | null | undefined>(undefined)
  const [updateField] = useUpdateDynamicFieldMutation()
  const [deleteField] = useDeleteDynamicFieldMutation()

  const toggleActive = async (f: DynamicField) => {
    try {
      await updateField({ id: f._id, data: { active: !f.active } }).unwrap()
      toast.success(f.active ? 'Field hidden' : 'Field shown')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  // 409 = insights hold values for this field. A second confirm removes them too.
  const remove = async (f: DynamicField) => {
    if (!confirm(`Delete the field "${f.label.en}" (${f.key})?`)) return
    try {
      await deleteField({ id: f._id }).unwrap()
      toast.success('Field deleted')
    } catch (error) {
      const err = error as { status?: number }
      if (err.status !== 409) return void toast.error(getErrorMessage(error))
      if (!confirm(`${getErrorMessage(error)}\n\nDelete the field and remove its values from every insight?`)) return
      try {
        const res = await deleteField({ id: f._id, purge: true }).unwrap()
        toast.success(`Field deleted (${res.valuesRemoved ?? 0} values removed)`)
      } catch (purgeError) {
        toast.error(getErrorMessage(purgeError))
      }
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className="text-muted mb-0">Fields define what each insight stores. Changes apply to the next save.</p>
        <button className="btn btn-primary" onClick={() => setEditing(null)}>
          Add field
        </button>
      </div>

      <div className="card table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr>
              {['Label', 'Key', 'Type', 'Section', 'Required', 'Languages', 'Filterable', 'Status', 'Order', ''].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center text-muted py-4">
                  No fields yet.
                </td>
              </tr>
            )}
            {fields.map((f) => (
              <tr key={f._id} className={f.active ? '' : 'text-muted'}>
                <td>
                  <div className="fw-semibold">{f.label.en}</div>
                  <div className="small" dir="rtl" lang="ar">
                    {f.label.ar}
                  </div>
                </td>
                <td className="font-monospace small">{f.key}</td>
                <td>{FIELD_TYPE_LABELS[f.type]}</td>
                <td>{f.group || '—'}</td>
                <td>{f.required ? 'Yes' : 'No'}</td>
                <td>{f.localized ? 'English + Arabic' : '—'}</td>
                <td>{f.filterable ? 'Yes' : 'No'}</td>
                <td>{f.active ? <span className="badge bg-success">Active</span> : <span className="badge bg-secondary">Hidden</span>}</td>
                <td>{f.order}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-soft-primary me-2" onClick={() => setEditing(f)}>
                    Edit
                  </button>
                  <button className="btn btn-sm btn-light me-2" onClick={() => toggleActive(f)}>
                    {f.active ? 'Hide' : 'Show'}
                  </button>
                  <button className="btn btn-sm btn-soft-danger" onClick={() => remove(f)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== undefined && <FieldDrawer field={editing} onClose={() => setEditing(undefined)} />}
    </>
  )
}
