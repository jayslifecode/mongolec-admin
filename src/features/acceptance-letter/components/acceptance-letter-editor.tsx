'use client'

import { useEffect, useMemo, useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'
import { Eye, Loader2, RotateCcw, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { PageHeader, StatusBadge } from '@/components/admin'
import {
  RESET_ACCEPTANCE_LETTER_TEMPLATE,
  UPDATE_ACCEPTANCE_LETTER_TEMPLATE,
} from '@/graphql/mutations/acceptance-letter'
import type { AcceptanceLetterTemplateResult } from '../lib/types'
import { validateTemplate } from '../lib/validate-template'
import { CommitmentSection, LetterSection, LiabilitySection, PhotoBioSection } from './letter-sections'
import { CustomQuestionsEditor } from './custom-questions-editor'
import { DetailsSection } from './details-section'
import { PlaceholderHelp } from './placeholder-help'
import { PreviewDialog } from './preview-dialog'

function formatDate(value: string): string {
  return new Date(value).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export function AcceptanceLetterEditor({ initial }: { initial: AcceptanceLetterTemplateResult }) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial.template)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [isResetOpen, setIsResetOpen] = useState(false)

  const [saveTemplate, { loading: isSaving }] = useMutation<{ updateAcceptanceLetterTemplate: AcceptanceLetterTemplateResult }>(
    UPDATE_ACCEPTANCE_LETTER_TEMPLATE
  )
  const [resetTemplate, { loading: isResetting }] = useMutation<{ resetAcceptanceLetterTemplate: AcceptanceLetterTemplateResult }>(
    RESET_ACCEPTANCE_LETTER_TEMPLATE
  )

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved.template), [draft, saved])
  const problems = useMemo(() => validateTemplate(draft), [draft])
  const savedIds = useMemo(() => new Set(saved.template.customQuestions.map((q) => q.id)), [saved])
  const savedRoomingValues = useMemo(
    () => new Set(saved.template.details.roomingPreference.options.map((o) => o.value)),
    [saved]
  )

  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const applyResult = (result: AcceptanceLetterTemplateResult) => {
    setSaved(result)
    setDraft(result.template)
  }

  const handleSave = async () => {
    if (problems.length > 0) {
      toast.error(problems[0])
      return
    }
    try {
      const { data } = await saveTemplate({ variables: { template: draft } })
      if (data) applyResult(data.updateAcceptanceLetterTemplate)
      toast.success('Acceptance letter saved')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the letter'))
    }
  }

  const handleReset = async () => {
    try {
      const { data } = await resetTemplate()
      if (data) applyResult(data.resetAcceptanceLetterTemplate)
      setIsResetOpen(false)
      toast.success('Restored the built-in letter')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not restore the defaults'))
    }
  }

  const busy = isSaving || isResetting

  return (
    <div className="space-y-6">
      <PageHeader
        title="Acceptance letter"
        description="The letter and form riders see after they are approved. It applies to every rally."
        badge={
          saved.isDefault || !saved.updatedAt ? (
            <StatusBadge>Using the built-in default</StatusBadge>
          ) : (
            <StatusBadge tone="success">Last saved {formatDate(saved.updatedAt)}</StatusBadge>
          )
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setIsResetOpen(true)}>
              <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
              Restore defaults
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setIsPreviewOpen(true)}>
              <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
              Preview
            </Button>
            <Button type="button" size="sm" disabled={busy || !isDirty} onClick={handleSave}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="mr-2 h-4 w-4" aria-hidden="true" />}
              Save
            </Button>
          </div>
        }
      />

      {isDirty && <p className="text-warning text-sm">You have unsaved changes.</p>}
      {problems.length > 0 && (
        <Alert variant="destructive">
          <AlertTitle>Fix before saving</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <PlaceholderHelp />
      <LetterSection value={draft.letter} onChange={(letter) => setDraft({ ...draft, letter })} />
      <CommitmentSection value={draft.commitment} onChange={(commitment) => setDraft({ ...draft, commitment })} />
      <LiabilitySection value={draft.liability} onChange={(liability) => setDraft({ ...draft, liability })} />
      <PhotoBioSection value={draft.photoBio} onChange={(photoBio) => setDraft({ ...draft, photoBio })} />
      <DetailsSection
        value={draft.details}
        savedRoomingValues={savedRoomingValues}
        onChange={(details) => setDraft({ ...draft, details })}
      />
      <CustomQuestionsEditor
        value={draft.customQuestions}
        savedIds={savedIds}
        onChange={(customQuestions) => setDraft({ ...draft, customQuestions })}
      />

      <PreviewDialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen} draft={draft} />

      <ConfirmDialog
        open={isResetOpen}
        onOpenChange={setIsResetOpen}
        title="Restore the built-in letter?"
        description="Your saved wording and questions are deleted and the built-in letter is used again. This cannot be undone."
        confirmLabel="Restore defaults"
        isPending={isResetting}
        onConfirm={handleReset}
      />
    </div>
  )
}
