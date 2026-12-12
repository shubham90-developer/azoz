'use client'

import React from 'react'

type Props = {
  title: string
  busy: boolean
  onClose: () => void
  saveFormId: string // the form the Save button submits (HTML form attribute)
  children: React.ReactNode
}

// Right-hand panel used by the insight and field editors (same look as the blog editor)
const SideDrawer = ({ title, busy, onClose, saveFormId, children }: Props) => (
  <>
    <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: '#0008', zIndex: 1040 }} onClick={() => !busy && onClose()} />
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="position-fixed top-0 end-0 bg-white h-100 shadow d-flex flex-column"
      style={{ width: 850, maxWidth: '100vw', zIndex: 1050 }}>
      <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
        <h5 className="mb-0">{title}</h5>
        <button type="button" className="btn btn-light" disabled={busy} onClick={onClose}>
          Close
        </button>
      </div>

      <div className="p-3 flex-grow-1" style={{ overflowY: 'auto', minHeight: 0 }}>
        <fieldset disabled={busy}>{children}</fieldset>
      </div>

      <div className="p-3 border-top d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-light" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button type="submit" form={saveFormId} className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  </>
)

export default SideDrawer
