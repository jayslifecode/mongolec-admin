'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery } from '@apollo/client/react'
import { toast } from 'sonner'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState, FormSection, InitialsAvatar } from '@/components/admin'
import {
  ADD_RIDERS_TO_RALLY,
  GET_RALLY_RIDERS,
  REMOVE_RIDER_FROM_RALLY,
} from '@/graphql/queries/rally-riders'
import { riderName, type RallyRiderLink } from '@/features/rallies/types/rally-riders'
import { QueryError } from './query-error'
import { AddRidersDialog } from './add-riders-dialog'

interface RallyRidersData {
  getRally: { id: string; participants: RallyRiderLink[] } | null
}

export function RallyRidersSection({ rallyId }: { rallyId: string }) {
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [riderToRemove, setRiderToRemove] = useState<RallyRiderLink | null>(null)

  const { data, loading, error, refetch } = useQuery<RallyRidersData>(GET_RALLY_RIDERS, {
    variables: { id: rallyId },
  })
  const [addRiders, { loading: isAdding }] = useMutation(ADD_RIDERS_TO_RALLY)
  const [removeRider, { loading: isRemoving }] = useMutation(REMOVE_RIDER_FROM_RALLY)

  const links = data?.getRally?.participants ?? []

  const handleAdd = async (participantIds: string[]) => {
    try {
      await addRiders({ variables: { rallyId, participantIds } })
      toast.success(participantIds.length === 1 ? 'Rider added' : `${participantIds.length} riders added`)
      setIsAddOpen(false)
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add the riders')
    }
  }

  const handleRemove = async () => {
    if (!riderToRemove) return
    try {
      await removeRider({ variables: { rallyId, participantId: riderToRemove.participant.id } })
      toast.success('Rider removed')
      setRiderToRemove(null)
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not remove the rider')
    }
  }

  const body = () => {
    if (loading && !data) return <Skeleton className="h-24" />
    if (error) return <QueryError title="Could not load the riders" message={error.message} onRetry={() => refetch()} />
    if (links.length === 0) {
      return <EmptyState title="No riders yet" description="Add riders who already have a profile." />
    }
    return (
      <ul className="divide-border divide-y">
        {links.map((link) => {
          const rider = link.participant
          const name = riderName(rider)
          return (
            <li key={rider.id} className="flex items-center gap-3 py-2.5">
              <InitialsAvatar name={name} src={rider.photo} size={36} />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/participant-profiles/${rider.id}/edit`}
                  className="block truncate text-sm font-medium hover:underline"
                >
                  {name}
                </Link>
                <p className="text-muted-foreground text-xs">
                  {link.role || 'Rider'} · {rider.rallyCount ?? 0} {rider.rallyCount === 1 ? 'rally' : 'rallies'}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove ${name} from this rally`}
                onClick={() => setRiderToRemove(link)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <FormSection
        title={`Riders (${links.length})`}
        description="Shown on the public rally page"
        actions={
          <Button type="button" size="sm" onClick={() => setIsAddOpen(true)}>
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            Add riders
          </Button>
        }
      >
        {body()}
      </FormSection>

      <AddRidersDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        linkedRiderIds={links.map((l) => l.participant.id)}
        isAdding={isAdding}
        onAdd={handleAdd}
      />

      <ConfirmDialog
        open={riderToRemove !== null}
        onOpenChange={(open) => !open && setRiderToRemove(null)}
        title="Remove this rider?"
        description={
          riderToRemove
            ? `${riderName(riderToRemove.participant)} will be taken off this rally. Their profile stays.`
            : ''
        }
        confirmLabel="Remove"
        isPending={isRemoving}
        onConfirm={handleRemove}
      />
    </>
  )
}
