'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@apollo/client/react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { InitialsAvatar } from '@/components/admin'
import { SEARCH_RIDERS } from '@/graphql/queries/rally-riders'
import { riderName, type RallyRider } from '@/features/rallies/types/rally-riders'

const SEARCH_LIMIT = 20
const SEARCH_DEBOUNCE_MS = 300

interface SearchRidersData {
  getParticipants: { participants: RallyRider[] }
}

interface AddRidersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  linkedRiderIds: string[]
  isAdding: boolean
  onAdd: (participantIds: string[]) => void
}

function riderLabel(count: number): string {
  return count === 1 ? '1 rider' : `${count} riders`
}

export function AddRidersDialog({ open, onOpenChange, linkedRiderIds, isAdding, onAdd }: AddRidersDialogProps) {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [search])

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setSearch('')
      setDebouncedSearch('')
      setSelectedIds([])
    }
    onOpenChange(next)
  }

  const { data, loading, error } = useQuery<SearchRidersData>(SEARCH_RIDERS, {
    variables: { search: debouncedSearch || undefined, limit: SEARCH_LIMIT },
    skip: !open,
    fetchPolicy: 'cache-and-network',
  })

  const riders = data?.getParticipants.participants ?? []

  const toggle = (id: string, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id)))

  return (
    <Dialog open={open} onOpenChange={(next) => !isAdding && handleOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add riders</DialogTitle>
          <DialogDescription>Pick riders who already have a profile. They join this rally&apos;s rider list.</DialogDescription>
        </DialogHeader>

        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search riders by name"
          aria-label="Search riders by name"
        />

        <div className="max-h-72 space-y-1 overflow-y-auto" aria-live="polite">
          {error && <p className="text-danger px-2 py-3 text-sm">{error.message}</p>}
          {!error && loading && riders.length === 0 && (
            <p className="text-muted-foreground flex items-center gap-2 px-2 py-3 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Searching…
            </p>
          )}
          {!error && !loading && riders.length === 0 && (
            <p className="text-muted-foreground px-2 py-3 text-sm">No riders found.</p>
          )}
          {riders.map((rider) => {
            const isLinked = linkedRiderIds.includes(rider.id)
            const name = riderName(rider)
            const checkboxId = `add-rider-${rider.id}`
            return (
              <label
                key={rider.id}
                htmlFor={checkboxId}
                className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
                aria-disabled={isLinked}
              >
                <Checkbox
                  id={checkboxId}
                  disabled={isLinked}
                  checked={isLinked || selectedIds.includes(rider.id)}
                  onCheckedChange={(checked) => toggle(rider.id, checked === true)}
                />
                <InitialsAvatar name={name} src={rider.photo} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{name}</span>
                  <span className="text-muted-foreground block text-xs">
                    {isLinked ? 'Already on this rally' : `${rider.rallyCount ?? 0} rallies`}
                  </span>
                </span>
              </label>
            )
          })}
        </div>

        <p className="text-muted-foreground text-xs">
          Not in the list?{' '}
          <Link href="/participant-profiles/create" className="text-foreground underline">
            Create a new rider
          </Link>
        </p>

        <DialogFooter>
          <Button type="button" variant="outline" disabled={isAdding} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={selectedIds.length === 0 || isAdding} onClick={() => onAdd(selectedIds)}>
            {isAdding && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {selectedIds.length === 0 ? 'Add riders' : `Add ${riderLabel(selectedIds.length)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
