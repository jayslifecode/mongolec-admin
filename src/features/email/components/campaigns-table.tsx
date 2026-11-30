'use client'

import type { ColumnDef } from '@tanstack/react-table'
import Link from 'next/link'
import { DataTable } from '@/components/data-table'
import { StatusBadge } from '@/components/admin'
import { AUDIENCE_LABELS } from '../lib/audience'
import { CAMPAIGN_STATUS_BADGE } from '../lib/campaign'
import { formatDateTime, personName } from '../lib/format'
import type { EmailCampaign } from '../lib/types'

const columns: ColumnDef<EmailCampaign>[] = [
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => <span className="text-sm whitespace-nowrap">{formatDateTime(row.original.createdAt)}</span>,
  },
  {
    accessorKey: 'subject',
    header: 'Subject',
    cell: ({ row }) => (
      <div className="max-w-[280px]">
        <Link href={`/email/${row.original.id}`} className="text-primary truncate text-sm font-medium underline-offset-2 hover:underline">
          {row.original.subject}
        </Link>
        <div className="text-muted-foreground truncate text-xs">Template: {row.original.templateName}</div>
      </div>
    ),
  },
  {
    accessorKey: 'audience',
    header: 'Audience',
    cell: ({ row }) => <span className="text-sm">{AUDIENCE_LABELS[row.original.audience]}</span>,
  },
  {
    id: 'organisation',
    header: 'Organisation',
    cell: ({ row }) => <span className="text-sm">{row.original.tenantName ?? 'All organisations'}</span>,
  },
  {
    id: 'results',
    header: 'Sent / failed / skipped',
    cell: ({ row }) => {
      const c = row.original
      return (
        <span className="text-sm tabular-nums">
          {c.sentCount} / {c.failedCount} / {c.skippedCount}
        </span>
      )
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const conf = CAMPAIGN_STATUS_BADGE[row.original.status]
      return <StatusBadge tone={conf.tone}>{conf.label}</StatusBadge>
    },
  },
  {
    id: 'sentBy',
    header: 'Sent by',
    cell: ({ row }) => <span className="text-sm">{personName(row.original.sentBy) || '-'}</span>,
  },
]

export function CampaignsTable({ campaigns, loading }: { campaigns: EmailCampaign[]; loading?: boolean }) {
  return <DataTable data={campaigns} columns={columns} loading={loading} showIndexColumn={false} emptyMessage="No emails found." />
}
