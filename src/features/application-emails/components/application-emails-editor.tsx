'use client'

import { useEffect, useMemo, useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'
import { Loader2, RotateCcw, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { FormSection, PageHeader, StatusBadge } from '@/components/admin'
import { StringListEditor } from '@/features/acceptance-letter/components/fields'
import { RESET_APPLICATION_EMAIL_SETTINGS, UPDATE_APPLICATION_EMAIL_SETTINGS } from '@/graphql/mutations/application-emails'
import {
  EMAIL_KIND,
  MAX_RECIPIENTS,
  type ApplicationEmailKind,
  type ApplicationEmailSettings,
  type ApplicationEmailSettingsResult,
  type InviteEmailText,
} from '../lib/types'
import { validateEmailSettings } from '../lib/validate-email-settings'
import { EmailPreviewDialog } from './email-preview-dialog'
import { EmailTextSection } from './email-text-section'

function formatDate(value: string): string {
  return new Date(value).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

/** What is sent: addresses trimmed and lower-cased (the server does the same). */
function forSaving(draft: ApplicationEmailSettings): ApplicationEmailSettings {
  return { ...draft, alertRecipients: draft.alertRecipients.map((a) => a.trim().toLowerCase()) }
}

export function ApplicationEmailsEditor({ initial }: { initial: ApplicationEmailSettingsResult }) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial.settings)
  const [previewKind, setPreviewKind] = useState<ApplicationEmailKind | null>(null)
  const [isResetOpen, setIsResetOpen] = useState(false)

  const [saveSettings, { loading: isSaving }] = useMutation<{ updateApplicationEmailSettings: ApplicationEmailSettingsResult }>(
    UPDATE_APPLICATION_EMAIL_SETTINGS
  )
  const [resetSettings, { loading: isResetting }] = useMutation<{ resetApplicationEmailSettings: ApplicationEmailSettingsResult }>(
    RESET_APPLICATION_EMAIL_SETTINGS
  )

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved.settings), [draft, saved])
  const problems = useMemo(() => validateEmailSettings(draft), [draft])

  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const applyResult = (result: ApplicationEmailSettingsResult) => {
    setSaved(result)
    setDraft(result.settings)
  }

  const handleSave = async () => {
    if (problems.length > 0) {
      toast.error(problems[0])
      return
    }
    try {
      const { data } = await saveSettings({ variables: { settings: forSaving(draft) } })
      if (data) applyResult(data.updateApplicationEmailSettings)
      toast.success('Application emails saved')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not save the emails'))
    }
  }

  const handleReset = async () => {
    try {
      const { data } = await resetSettings()
      if (data) applyResult(data.resetApplicationEmailSettings)
      setIsResetOpen(false)
      toast.success('Restored the built-in emails')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not restore the defaults'))
    }
  }

  const busy = isSaving || isResetting
  const recipients = draft.alertRecipients

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application emails"
        description="Who hears about new applications, and the emails applicants get automatically."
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

      <FormSection
        title="Team alerts"
        description="Every new application, and every acceptance letter a rider sends in, is emailed with all the answers to these addresses."
      >
        <StringListEditor
          idPrefix="alert-recipient"
          label="Send alerts to"
          noun="Address"
          items={recipients}
          onChange={(alertRecipients) => setDraft({ ...draft, alertRecipients })}
          max={MAX_RECIPIENTS}
          addLabel="Add address"
          hint={
            recipients.length === 0
              ? `No addresses yet, so alerts go to ${saved.fallbackRecipient}.`
              : `Up to ${MAX_RECIPIENTS} addresses. Remove them all to send alerts to ${saved.fallbackRecipient} again.`
          }
        />
      </FormSection>

      <EmailTextSection
        emailKey="applicationReceived"
        title="Application received email"
        description="Sent to the applicant right after they apply on the website."
        value={{ ...draft.applicationReceived, buttonLabel: '' }}
        onChange={({ buttonLabel: _unused, ...applicationReceived }: InviteEmailText) => setDraft({ ...draft, applicationReceived })}
        onPreview={() => setPreviewKind(EMAIL_KIND.applicationReceived)}
      />
      <EmailTextSection
        emailKey="acceptanceInvite"
        title="Acceptance link email"
        description="Sent to a rider when their application is approved (and by Resend acceptance email), with their private acceptance-letter link."
        value={draft.acceptanceInvite}
        onChange={(acceptanceInvite) => setDraft({ ...draft, acceptanceInvite })}
        onPreview={() => setPreviewKind(EMAIL_KIND.acceptanceInvite)}
      />

      <EmailPreviewDialog kind={previewKind} draft={forSaving(draft)} onClose={() => setPreviewKind(null)} />

      <ConfirmDialog
        open={isResetOpen}
        onOpenChange={setIsResetOpen}
        title="Restore the built-in emails?"
        description="The saved alert addresses and email wording are deleted; alerts go to the default address and the built-in wording is used again. This cannot be undone."
        confirmLabel="Restore defaults"
        isPending={isResetting}
        onConfirm={handleReset}
      />
    </div>
  )
}
