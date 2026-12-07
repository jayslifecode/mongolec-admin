'use client'

import { useEffect } from 'react'
import { useLazyQuery } from '@apollo/client/react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PREVIEW_APPLICATION_EMAIL } from '@/graphql/queries/application-emails'
import type { ApplicationEmailKind, ApplicationEmailSettings } from '../lib/types'

interface PreviewData {
  previewApplicationEmail: { subject: string; html: string }
}

interface EmailPreviewDialogProps {
  kind: ApplicationEmailKind | null
  draft: ApplicationEmailSettings
  onClose: () => void
}

/** The email exactly as it is sent, for a sample rider ("Alex Rider", Mongolia 2027), from the unsaved draft. */
export function EmailPreviewDialog({ kind, draft, onClose }: EmailPreviewDialogProps) {
  const [fetchPreview, { data, loading, error }] = useLazyQuery<PreviewData>(PREVIEW_APPLICATION_EMAIL, {
    fetchPolicy: 'network-only',
  })

  useEffect(() => {
    if (kind) void fetchPreview({ variables: { kind, settings: draft } })
    // The draft is captured when the dialog opens; edits wait for the next preview.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind])

  const preview = data?.previewApplicationEmail

  return (
    <Dialog open={kind !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Email preview</DialogTitle>
          <DialogDescription>As a sample rider, Alex Rider, applying for Mongolia 2027 would get it.</DialogDescription>
        </DialogHeader>
        {loading && (
          <div className="text-muted-foreground flex items-center gap-2 text-sm" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Rendering…
          </div>
        )}
        {error && !loading && (
          <p className="text-destructive text-sm" role="alert">
            {error.message}
          </p>
        )}
        {preview && !loading && (
          <div className="space-y-2">
            <p className="text-sm">
              <span className="text-muted-foreground">Subject: </span>
              <strong>{preview.subject}</strong>
            </p>
            {/* sandbox with no permissions: the email HTML can't run scripts or reach the admin */}
            <iframe title="Email preview" sandbox="" srcDoc={preview.html} className="h-[60vh] w-full rounded-md border bg-white" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
