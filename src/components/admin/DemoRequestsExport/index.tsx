import React from 'react'
import ExportCsvButton from '@/components/admin/shared/ExportCsvButton'

/**
 * Rendered above the Demo Requests list table (admin.components.beforeListTable)
 * to give admins a CSV export of all demo requests.
 */
export function DemoRequestsExport() {
  return (
    <div style={{ margin: '0.5rem 0 1rem' }}>
      <ExportCsvButton kind="demo-requests" label="Export demo requests" />
    </div>
  )
}

export default DemoRequestsExport
