'use client'

import { useEffect } from 'react'
import { useQuery } from '@apollo/client/react'
import { AlertCircle, ExternalLink, FileText } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState, FormField } from '@/components/admin'
import { ListError } from '@/features/people/components/list-error'
import { GET_EMAIL_TEMPLATE, GET_EMAIL_TEMPLATES } from '@/graphql/queries/email'
import { cn } from '@/lib/utils'
import { TEMPLATE_VARIABLES, templateHasUnsubscribeLink, variableTag } from '../lib/template-check'
import type { EmailTemplateDetail, EmailTemplateSummary } from '../lib/types'

interface TemplateStepProps {
  templateId: string | null
  subject: string
  onChoose: (id: string) => void
  onLoaded: (template: EmailTemplateDetail) => void
  onSubjectChange: (subject: string) => void
}

function UnsubscribeHelp({ withError }: { withError: boolean }) {
  return (
    <Alert variant={withError ? 'destructive' : 'default'}>
      <AlertCircle className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>{withError ? 'This template has no unsubscribe link' : 'Writing templates'}</AlertTitle>
      <AlertDescription className={withError ? 'text-danger!' : undefined}>
        <p>
          {withError
            ? 'Every email must carry an unsubscribe link. Open the template in Resend, add a link whose address is '
            : 'Design templates in Resend. Use these placeholders in the text: '}
          {withError && <code className="font-mono">{variableTag('UNSUBSCRIBE_LINK')}</code>}
          {withError && ', then publish it again.'}
        </p>
        <ul className="mt-1 list-disc pl-5">
          {TEMPLATE_VARIABLES.map((v) => (
            <li key={v.name}>
              <code className="font-mono">{variableTag(v.name)}</code> is {v.description}
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  )
}

export function TemplateStep({ templateId, subject, onChoose, onLoaded, onSubjectChange }: TemplateStepProps) {
  const list = useQuery<{ emailTemplates: EmailTemplateSummary[] }>(GET_EMAIL_TEMPLATES, { fetchPolicy: 'cache-and-network' })
  const detail = useQuery<{ emailTemplate: EmailTemplateDetail | null }>(GET_EMAIL_TEMPLATE, {
    variables: { id: templateId },
    skip: !templateId,
  })
  const templates = list.data?.emailTemplates ?? []
  const template = templateId ? (detail.data?.emailTemplate ?? null) : null

  const loaded = detail.data?.emailTemplate ?? null
  useEffect(() => {
    if (loaded) onLoaded(loaded)
  }, [loaded, onLoaded])

  if (list.error && !list.data) return <ListError message={list.error.message} onRetry={() => list.refetch()} />
  if (list.loading && !list.data) return <Skeleton className="h-28 w-full" />
  if (templates.length === 0) {
    return (
      <div className="border-border bg-card rounded-xl border">
        <EmptyState
          icon={FileText}
          title="No published templates"
          description="Design a template in Resend and publish it, then come back."
          action={<a className="text-primary text-sm underline" href="https://resend.com/templates" target="_blank" rel="noreferrer">Open Resend templates</a>}
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">Choose a template.</p>
        <a className="text-primary inline-flex items-center gap-1 text-sm underline-offset-2 hover:underline" href="https://resend.com/templates" target="_blank" rel="noreferrer">
          Design a new template in Resend <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      <div role="radiogroup" aria-label="Email template" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => {
          const isSelected = t.id === templateId
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => t.id !== templateId && onChoose(t.id)}
              className={cn(
                'bg-card focus-visible:ring-ring/50 rounded-xl border p-4 text-left outline-none focus-visible:ring-[3px]',
                isSelected ? 'border-primary ring-primary/30 ring-2' : 'border-border hover:bg-muted/50'
              )}
            >
              <FileText className="text-muted-foreground mb-2 h-4 w-4" aria-hidden="true" />
              <div className="text-sm font-medium">{t.name}</div>
              {t.alias && <div className="text-muted-foreground text-xs">{t.alias}</div>}
            </button>
          )
        })}
      </div>

      {templateId && (
        <div className="space-y-4" aria-live="polite">
          {detail.loading && !template && <Skeleton className="h-64 w-full" />}
          {detail.error && <ListError message={detail.error.message} onRetry={() => detail.refetch()} />}
          {template && (
            <>
              {!templateHasUnsubscribeLink(template) && <UnsubscribeHelp withError />}
              <FormField
                id="email-subject"
                label="Subject"
                required
                description={template.subject ? 'Starts as the template subject. Change it if you like.' : 'This template has no subject, so write one.'}
              >
                {(props) => <Input {...props} value={subject} onChange={(e) => onSubjectChange(e.target.value)} maxLength={200} />}
              </FormField>
              <div>
                <div className="mb-1.5 text-sm font-medium">Preview</div>
                <iframe
                  title={`Preview of ${template.name}`}
                  sandbox=""
                  srcDoc={template.html}
                  className="border-border h-[420px] w-full rounded-xl border bg-white"
                />
              </div>
              {templateHasUnsubscribeLink(template) && <UnsubscribeHelp withError={false} />}
            </>
          )}
        </div>
      )}
    </div>
  )
}
