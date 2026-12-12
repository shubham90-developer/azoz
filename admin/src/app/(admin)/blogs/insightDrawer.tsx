'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import {
  useCreateDynamicInsightMutation,
  useGetDynamicInsightByIdQuery,
  useUpdateDynamicInsightMutation,
  type DynamicField,
  type DynamicInsight,
  type DynamicStatus,
} from '@/store/insightsApi'
import DynamicInsightForm, { type FormResult } from './form'
import SideDrawer from './drawer'
import { getErrorMessage, toLocalDateTimeInput } from './utils'

const FORM_ID = 'dynamic-insight-form'

type Meta = { status: DynamicStatus; publishedAt: string; order: string }

type Props = {
  id: string | null // null = new insight
  fields: DynamicField[] // active fields, in display order
  onClose: () => void
}

// Opens for a new or an existing insight. Editing waits for the saved record,
// so the form starts from the latest values.
const InsightDrawer = ({ id, fields, onClose }: Props) => {
  const isEdit = !!id
  const record = useGetDynamicInsightByIdQuery(id ?? '', { skip: !id })
  const [create, creating] = useCreateDynamicInsightMutation()
  const [update, updating] = useUpdateDynamicInsightMutation()
  const busy = creating.isLoading || updating.isLoading

  const save = async (result: FormResult, meta: Meta) => {
    const data: Record<string, unknown> = {
      ...result.data,
      status: meta.status,
      order: Number(meta.order) || 0,
    }
    if (meta.publishedAt) data.publishedAt = new Date(meta.publishedAt).toISOString()

    try {
      if (id) {
        await update({ id, data, files: result.files, clear: result.clear }).unwrap()
        toast.success('Insight saved')
      } else {
        await create({ data, files: result.files }).unwrap()
        toast.success('Insight added')
      }
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <SideDrawer title={isEdit ? 'Edit insight' : 'Add insight'} busy={busy} onClose={onClose} saveFormId={FORM_ID}>
      {isEdit && record.isLoading && <p className="text-muted">Loading…</p>}

      {isEdit && record.isError && (
        <div>
          <p className="text-danger">Could not load this insight.</p>
          <button type="button" className="btn btn-sm btn-light" onClick={() => record.refetch()}>
            Try again
          </button>
        </div>
      )}

      {(!isEdit || record.data) && <DrawerBody key={record.data?._id ?? 'new'} record={record.data ?? null} fields={fields} onSubmit={save} />}
    </SideDrawer>
  )
}

/* ---------- the body mounts once the record (if any) is ready ---------- */

const DrawerBody = ({
  record,
  fields,
  onSubmit,
}: {
  record: DynamicInsight | null
  fields: DynamicField[]
  onSubmit: (result: FormResult, meta: Meta) => void
}) => {
  const [meta, setMeta] = useState<Meta>(() => ({
    status: record?.status ?? 'draft',
    publishedAt: toLocalDateTimeInput(record?.publishedAt ?? new Date().toISOString()),
    order: String(record?.order ?? 0),
  }))

  const patch = (p: Partial<Meta>) => setMeta((prev) => ({ ...prev, ...p }))

  return (
    <>
      <fieldset className="border rounded p-3 mb-4">
        <legend className="h6 text-uppercase text-muted fw-semibold px-1">Publishing</legend>
        <div className="row g-3">
          <div className="col-md-4">
            <label htmlFor="insight-status" className="form-label">
              Status
            </label>
            <select
              id="insight-status"
              className="form-select"
              value={meta.status}
              onChange={(e) => patch({ status: e.target.value as DynamicStatus })}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="col-md-5">
            <label htmlFor="insight-published-at" className="form-label">
              Publish date
            </label>
            <input
              id="insight-published-at"
              type="datetime-local"
              className="form-control"
              value={meta.publishedAt}
              onChange={(e) => patch({ publishedAt: e.target.value })}
            />
            <div className="form-text">A date in the future schedules the insight.</div>
          </div>
          <div className="col-md-3">
            <label htmlFor="insight-order" className="form-label">
              Order
            </label>
            <input
              id="insight-order"
              type="number"
              min={0}
              className="form-control"
              value={meta.order}
              onChange={(e) => patch({ order: e.target.value })}
            />
          </div>
        </div>
      </fieldset>

      <DynamicInsightForm id={FORM_ID} fields={fields} record={record} onSubmit={(result) => onSubmit(result, meta)} />
    </>
  )
}

export default InsightDrawer
