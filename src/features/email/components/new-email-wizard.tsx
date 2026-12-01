'use client'

import { useCallback, useMemo, useReducer, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client/react'
import { toast } from 'sonner'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PageHeader } from '@/components/admin'
import { isSuperAdmin } from '@/lib/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { SEND_EMAIL_CAMPAIGN } from '@/graphql/mutations/email'
import { GET_TENANTS } from '@/graphql/queries/tenant'
import { buildAudienceFilter, type AudienceSelection } from '../lib/audience'
import { selectedEmails, selectionReducer, exceedsCampaignMaximum } from '../lib/selection'
import { effectiveSubject, templateHasUnsubscribeLink } from '../lib/template-check'
import type { EmailCampaign, EmailRecipient, EmailTemplateDetail } from '../lib/types'
import { TemplateStep } from './template-step'
import { AudienceStep } from './audience-step'
import { ReviewStep } from './review-step'

const STEPS = ['Template', 'Audience', 'Review & send'] as const

type AudienceValue = Omit<AudienceSelection, 'isSuperAdmin' | 'search'>

export function NewEmailWizard() {
  const router = useRouter()
  const viewer = useAuthStore((s) => s.user)
  const isSuper = viewer ? isSuperAdmin(viewer) : false

  const [step, setStep] = useState(0)
  const [templateId, setTemplateId] = useState<string | null>(null)
  const [template, setTemplate] = useState<EmailTemplateDetail | null>(null)
  const [subject, setSubject] = useState('')
  const [audienceValue, setAudienceValue] = useState<AudienceValue>({ audience: 'NEWSLETTER', organisation: 'own' })
  const [recipients, setRecipients] = useState<EmailRecipient[]>([])
  const [selection, dispatch] = useReducer(selectionReducer, new Set<string>() as ReadonlySet<string>)
  const loadedKey = useRef<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const tenants = useQuery<{ tenants: { id: string; name: string }[] }>(GET_TENANTS, { skip: !isSuper })
  const [sendCampaign, { loading: isSending }] = useMutation<{ sendEmailCampaign: EmailCampaign }>(SEND_EMAIL_CAMPAIGN)

  const onChooseTemplate = useCallback((id: string) => {
    setTemplateId(id)
    setTemplate(null)
    setSubject('')
  }, [])
  const onTemplateLoaded = useCallback((t: EmailTemplateDetail) => {
    setTemplate(t)
    setSubject(t.subject ?? '')
  }, [])
  const onRecipientsLoaded = useCallback((list: EmailRecipient[], key: string) => {
    // Re-tick everyone only when the audience changed, so going back and forth keeps unticks.
    if (loadedKey.current === key) return
    loadedKey.current = key
    setRecipients(list)
    dispatch({ type: 'reset', recipients: list })
  }, [])

  const emails = useMemo(() => selectedEmails(recipients, selection), [recipients, selection])
  const finalSubject = effectiveSubject(subject, template)
  const templateReady = template !== null && templateHasUnsubscribeLink(template) && finalSubject !== ''
  const canGoNext = step === 0 ? templateReady : emails.length > 0
  const isReview = step === 2
  const canSend = isReview && templateReady && emails.length > 0 && !exceedsCampaignMaximum(emails.length)

  const organisationName =
    audienceValue.organisation === 'all'
      ? 'All organisations'
      : audienceValue.organisation === 'own'
        ? (viewer?.tenant?.name ?? 'Your organisation')
        : (tenants.data?.tenants.find((t) => t.id === audienceValue.organisation)?.name ?? 'Selected organisation')

  const send = async () => {
    if (!template) return
    setSendError(null)
    try {
      const filter = buildAudienceFilter({ ...audienceValue, isSuperAdmin: isSuper })
      const result = await sendCampaign({ variables: { input: { templateId: template.id, subject: finalSubject, filter, emails } } })
      if (result.error) throw result.error
      const id = result.data?.sendEmailCampaign.id
      if (!id) throw new Error('The email was not accepted. Please try again.')
      toast.success('Email is being sent')
      router.push(`/email/${id}`)
    } catch (err) {
      setConfirmOpen(false)
      setSendError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="New email" description="Pick a template, choose who gets it, then send." backHref="/email" />

      <ol className="flex flex-wrap gap-2" aria-label="Steps">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? 'step' : undefined}
            className={
              i === step
                ? 'bg-primary text-primary-foreground rounded-full px-3 py-1 text-xs font-medium'
                : 'bg-muted text-muted-foreground rounded-full px-3 py-1 text-xs font-medium'
            }
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      <div className="bg-card border-border rounded-xl border p-4 sm:p-6">
        <div hidden={step !== 0}>
          <TemplateStep
            templateId={templateId}
            subject={subject}
            onChoose={onChooseTemplate}
            onLoaded={onTemplateLoaded}
            onSubjectChange={setSubject}
          />
        </div>
        {step === 1 && (
          <AudienceStep
            value={audienceValue}
            isSuperAdmin={isSuper}
            selection={selection}
            dispatch={dispatch}
            onChange={setAudienceValue}
            onRecipientsLoaded={onRecipientsLoaded}
            recipients={recipients}
          />
        )}
        {isReview && (
          <ReviewStep
            templateName={template?.name ?? ''}
            subject={finalSubject}
            audience={audienceValue.audience}
            organisationName={organisationName}
            recipientCount={emails.length}
            error={sendError}
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="outline" disabled={step === 0 || isSending} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        {isReview ? (
          <Button type="button" disabled={!canSend || isSending} onClick={() => setConfirmOpen(true)}>
            <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Send email
          </Button>
        ) : (
          <Button type="button" disabled={!canGoNext} onClick={() => setStep(step + 1)}>
            Next
          </Button>
        )}
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !isSending && setConfirmOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send this email now?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{finalSubject}&rdquo; will be sent to {emails.length.toLocaleString()} {emails.length === 1 ? 'person' : 'people'}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSending}>Cancel</AlertDialogCancel>
            <Button type="button" disabled={isSending} onClick={send}>
              {isSending ? 'Sending…' : 'Yes, send'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
