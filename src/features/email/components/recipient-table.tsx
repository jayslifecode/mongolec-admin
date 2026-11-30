'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AUDIENCE_LABELS } from '../lib/audience'
import { personName } from '../lib/format'
import { isSelectable, keyOf } from '../lib/selection'
import type { EmailRecipient } from '../lib/types'

interface RecipientTableProps {
  recipients: readonly EmailRecipient[]
  selection: ReadonlySet<string>
  showOrganisation: boolean
  onToggle: (email: string) => void
}

/** Recipients with a tick box each. Opted-out people are greyed, labelled and cannot be ticked. */
export function RecipientTable({ recipients, selection, showOrganisation, onToggle }: RecipientTableProps) {
  return (
    <div className="border-border max-h-[420px] overflow-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"><span className="sr-only">Send</span></TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Name</TableHead>
            {showOrganisation && <TableHead>Organisation</TableHead>}
            <TableHead>From</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recipients.map((r, i) => {
            const disabled = !isSelectable(r)
            return (
              <TableRow key={`${r.tenantId}-${r.email}-${i}`} className={disabled ? 'bg-muted/40 text-muted-foreground' : undefined}>
                <TableCell>
                  <Checkbox
                    aria-label={`Send to ${r.email}`}
                    checked={!disabled && selection.has(keyOf(r.email))}
                    disabled={disabled}
                    onCheckedChange={() => onToggle(r.email)}
                  />
                </TableCell>
                <TableCell className="text-sm">
                  {r.email}
                  {disabled && <span className="bg-muted ml-2 rounded-md px-1.5 py-0.5 text-xs font-medium">Unsubscribed</span>}
                </TableCell>
                <TableCell className="text-sm">{personName(r) || '-'}</TableCell>
                {showOrganisation && <TableCell className="text-sm">{r.tenantName ?? '-'}</TableCell>}
                <TableCell className="text-xs">{r.sources.map((s) => AUDIENCE_LABELS[s]).join(', ')}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
