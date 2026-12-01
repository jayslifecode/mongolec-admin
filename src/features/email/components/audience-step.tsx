'use client'

import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { Search, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/admin'
import { SegmentedControl } from '@/components/admin/segmented-control'
import { ListError } from '@/features/people/components/list-error'
import { applicationStatusConfig } from '@/features/applications/types'
import { GET_EMAIL_RECIPIENTS } from '@/graphql/queries/email'
import { GET_RALLIES } from '@/graphql/queries/rallies'
import { GET_TENANTS } from '@/graphql/queries/tenant'
import { AUDIENCE_OPTIONS, matchesSearch, type AudienceSelection } from '../lib/audience'
import { buildAudienceFilter } from '../lib/audience'
import { isSelectable } from '../lib/selection'
import type { EmailAudience, EmailRecipient } from '../lib/types'
import { RecipientTable } from './recipient-table'
import type { SelectionAction } from '../lib/selection'

const ANY = 'any'

interface TenantOption { id: string; name: string; slug: string }
interface RallyOption { id: string; title: string }

interface AudienceStepProps {
  value: Omit<AudienceSelection, 'isSuperAdmin' | 'search'>
  isSuperAdmin: boolean
  selection: ReadonlySet<string>
  dispatch: (action: SelectionAction) => void
  onChange: (value: Omit<AudienceSelection, 'isSuperAdmin' | 'search'>) => void
  onRecipientsLoaded: (recipients: EmailRecipient[], filterKey: string) => void
  recipients: EmailRecipient[]
}

export function AudienceStep({ value, isSuperAdmin, selection, dispatch, onChange, onRecipientsLoaded, recipients }: AudienceStepProps) {
  const [search, setSearch] = useState('')
  const filter = useMemo(() => buildAudienceFilter({ ...value, isSuperAdmin }), [value, isSuperAdmin])

  const tenants = useQuery<{ tenants: TenantOption[] }>(GET_TENANTS, { skip: !isSuperAdmin })
  const tenantList = tenants.data?.tenants ?? []
  const pickedTenant = tenantList.find((t) => t.id === value.organisation)

  const rallies = useQuery<{ getRallies: { rallies: RallyOption[] } }>(GET_RALLIES, {
    variables: { limit: 100, page: 1 },
    skip: value.audience !== 'APPLICANTS' || (isSuperAdmin && !pickedTenant && value.organisation !== 'own'),
    context: pickedTenant ? { headers: { 'X-Tenant-ID': pickedTenant.slug } } : undefined,
  })

  const result = useQuery<{ emailRecipients: { recipients: EmailRecipient[]; total: number; optedOutCount: number } }>(
    GET_EMAIL_RECIPIENTS,
    { variables: { filter }, fetchPolicy: 'network-only' }
  )
  const loaded = result.data?.emailRecipients
  const filterKey = JSON.stringify(filter)
  useEffect(() => {
    if (loaded && !result.loading) onRecipientsLoaded(loaded.recipients, filterKey)
  }, [loaded, result.loading, filterKey, onRecipientsLoaded])

  const shown = useMemo(() => recipients.filter((r) => matchesSearch(r, search)), [recipients, search])
  const selectedCount = recipients.filter((r) => isSelectable(r) && selection.has(r.email.trim().toLowerCase())).length
  const eligibleCount = recipients.filter(isSelectable).length
  const optedOutCount = loaded?.optedOutCount ?? recipients.length - eligibleCount
  const isLoading = result.loading

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label id="audience-label">Who should get this email?</Label>
        <div className="overflow-x-auto">
          <SegmentedControl
            ariaLabel="Audience"
            value={value.audience}
            onValueChange={(audience: EmailAudience) => {
              setSearch('')
              onChange({ ...value, audience, rallyId: undefined, applicationStatus: undefined })
            }}
            options={AUDIENCE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        </div>
        <p className="text-muted-foreground text-xs">{AUDIENCE_OPTIONS.find((o) => o.value === value.audience)?.hint}</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {isSuperAdmin && (
          <div className="space-y-1.5">
            <Label htmlFor="email-organisation">Organisation</Label>
            <Select
              value={value.organisation}
              onValueChange={(organisation) => onChange({ ...value, organisation, rallyId: undefined })}
            >
              <SelectTrigger id="email-organisation" className="w-[220px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="own">My organisation</SelectItem>
                <SelectItem value="all">All organisations</SelectItem>
                {tenantList.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {value.audience === 'APPLICANTS' && value.organisation !== 'all' && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="email-rally">Rally</Label>
              <Select value={value.rallyId ?? ANY} onValueChange={(v) => onChange({ ...value, rallyId: v === ANY ? undefined : v })}>
                <SelectTrigger id="email-rally" className="w-[220px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={ANY}>Any rally</SelectItem>
                  {(rallies.data?.getRallies.rallies ?? []).map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email-app-status">Application status</Label>
              <Select value={value.applicationStatus ?? ANY} onValueChange={(v) => onChange({ ...value, applicationStatus: v === ANY ? undefined : v })}>
                <SelectTrigger id="email-app-status" className="w-[200px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={ANY}>Any status</SelectItem>
                  {Object.entries(applicationStatusConfig).map(([key, conf]) => (
                    <SelectItem key={key} value={key}>{conf.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}
      </div>

      {result.error && !result.data ? (
        <ListError message={result.error.message} onRetry={() => result.refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : recipients.length === 0 ? (
        <div className="border-border bg-card rounded-xl border">
          <EmptyState icon={Users} title="No one to email here" description="Nobody matches this audience yet. Try another audience or filter." />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-3.5 w-3.5" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search recipients by email or name"
                placeholder="Search people…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-[240px] pl-8 text-sm"
              />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => dispatch({ type: 'selectAll', recipients: shown })}>Select all</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => dispatch({ type: 'selectNone', recipients: shown })}>Select none</Button>
            <p role="status" aria-live="polite" className="text-muted-foreground ml-auto text-sm">
              <strong className="text-foreground">{selectedCount}</strong> of {eligibleCount} selected
              {optedOutCount > 0 && ` · ${optedOutCount} unsubscribed`}
            </p>
          </div>
          {shown.length === 0 ? (
            <p className="text-muted-foreground text-sm">No one matches that search.</p>
          ) : (
            <RecipientTable
              recipients={shown}
              selection={selection}
              showOrganisation={isSuperAdmin && value.organisation === 'all'}
              onToggle={(email) => dispatch({ type: 'toggle', email })}
            />
          )}
        </div>
      )}
    </div>
  )
}
