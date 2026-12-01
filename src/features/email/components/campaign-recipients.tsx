'use client'

import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/data-table'
import { StatusBadge } from '@/components/admin'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RECIPIENT_STATUS_BADGE } from '../lib/campaign'
import { formatDateTime } from '../lib/format'
import type { EmailCampaignRecipientRow, EmailRecipientStatus } from '../lib/types'

const columns: ColumnDef<EmailCampaignRecipientRow>[] = [
  { accessorKey: 'email', header: 'Email', cell: ({ row }) => <span className="text-sm">{row.original.email}</span> },
  { id: 'firstName', header: 'Name', cell: ({ row }) => <span className="text-sm">{row.original.firstName || '-'}</span> },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const conf = RECIPIENT_STATUS_BADGE[row.original.status]
      return <StatusBadge tone={conf.tone}>{conf.label}</StatusBadge>
    },
  },
  { id: 'sentAt', header: 'Sent', cell: ({ row }) => <span className="text-sm whitespace-nowrap">{formatDateTime(row.original.sentAt)}</span> },
  { id: 'error', header: 'Problem', cell: ({ row }) => <span className="text-danger text-sm">{row.original.error ?? ''}</span> },
]

export function CampaignRecipients({ rows }: { rows: EmailCampaignRecipientRow[] }) {
  const [status, setStatus] = useState<EmailRecipientStatus | 'all'>('all')
  const visible = useMemo(() => (status === 'all' ? rows : rows.filter((r) => r.status === status)), [rows, status])

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Label htmlFor="recipient-status-filter" className="text-sm">Show</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as EmailRecipientStatus | 'all')}>
          <SelectTrigger id="recipient-status-filter" className="h-9 w-[170px] text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All recipients</SelectItem>
            {(Object.keys(RECIPIENT_STATUS_BADGE) as EmailRecipientStatus[]).map((s) => (
              <SelectItem key={s} value={s}>{RECIPIENT_STATUS_BADGE[s].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <DataTable data={visible} columns={columns} showIndexColumn={false} emptyMessage="No recipients with this status." />
    </div>
  )
}
