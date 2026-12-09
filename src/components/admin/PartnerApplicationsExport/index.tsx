import React from 'react'
import ExportCsvButton from '@/components/admin/shared/ExportCsvButton'

/**
 * Rendered above the Partner Applications list table
 * (admin.components.beforeListTable) for a CSV export of all applications.
 */
export function PartnerApplicationsExport() {
  return (
    <div style={{ margin: '0.5rem 0 1rem' }}>
      <ExportCsvButton kind="partner-applications" label="Export applications" />
    </div>
  )
}

export default PartnerApplicationsExport
