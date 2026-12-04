'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLazyQuery, useQuery } from '@apollo/client/react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { GET_RALLIES } from '@/graphql/queries/rallies'
import { PREVIEW_ACCEPTANCE_LETTER } from '@/graphql/queries/acceptance-letter'
import type { AcceptanceLetterTemplate, RenderedAcceptanceLetter } from '../lib/types'
import { RenderedLetter } from './rendered-letter'

const RALLY_PICKER_LIMIT = 100

interface RallyOption {
  id: string
  title: string | { en?: string; mn?: string }
}

interface RalliesData {
  getRallies: { rallies: RallyOption[] }
}

interface PreviewData {
  previewAcceptanceLetter: RenderedAcceptanceLetter
}

const rallyTitle = (title: RallyOption['title']): string =>
  typeof title === 'string' ? title : title?.en || title?.mn || 'Untitled rally'

interface PreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  draft: AcceptanceLetterTemplate
}

export function PreviewDialog({ open, onOpenChange, draft }: PreviewDialogProps) {
  const [rallyId, setRallyId] = useState('')
  const latestRequest = useRef(0)
  const [letter, setLetter] = useState<RenderedAcceptanceLetter | null>(null)

  const { data, loading: ralliesLoading, error: ralliesError } = useQuery<RalliesData>(GET_RALLIES, {
    variables: { limit: RALLY_PICKER_LIMIT },
    skip: !open,
  })
  const [fetchPreview, { loading: isRendering }] = useLazyQuery<PreviewData>(PREVIEW_ACCEPTANCE_LETTER, {
    fetchPolicy: 'network-only',
  })

  const rallies = data?.getRallies.rallies ?? []

  const fetchRef = useRef(fetchPreview)
  fetchRef.current = fetchPreview

  const render = useCallback(async () => {
    if (!rallyId) return
    setLetter(null)
    const requestId = ++latestRequest.current
    const result = await fetchRef.current({ variables: { rallyId, template: draft } })
    if (requestId !== latestRequest.current) return
    if (result.data?.previewAcceptanceLetter) {
      setLetter(result.data.previewAcceptanceLetter)
      return
    }
    toast.error(result.error?.message || 'Could not render the preview')
  }, [rallyId, draft])

  // Render when the dialog opens, when another rally is picked, and when the draft changes.
  useEffect(() => {
    if (open) void render()
    else latestRequest.current += 1
  }, [open, render])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>
            See your unsaved changes as a rider would, filled in for the rally you pick.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label htmlFor="preview-rally">Rally</Label>
          <Select value={rallyId} onValueChange={setRallyId} disabled={ralliesLoading || rallies.length === 0}>
            <SelectTrigger id="preview-rally" className="w-full sm:w-80">
              <SelectValue placeholder={ralliesLoading ? 'Loading rallies…' : 'Pick a rally'} />
            </SelectTrigger>
            <SelectContent>
              {rallies.map((rally) => (
                <SelectItem key={rally.id} value={rally.id}>
                  {rallyTitle(rally.title)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {ralliesError && <p className="text-danger text-xs">{ralliesError.message}</p>}
        </div>

        {isRendering && (
          <p className="text-muted-foreground flex items-center gap-2 text-sm" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Rendering…
          </p>
        )}
        {!isRendering && letter && <RenderedLetter letter={letter} />}
        {!isRendering && letter && (
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={() => void render()}>
              Refresh
            </Button>
            <Button type="button" variant="outline" className="ml-2" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
