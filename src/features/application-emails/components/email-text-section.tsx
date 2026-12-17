'use client'

import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormSection } from '@/components/admin'
import { StringListEditor, TextField } from '@/features/acceptance-letter/components/fields'
import { EMAIL_PLACEHOLDERS, type EditableEmailKey, type InviteEmailText } from '../lib/types'

interface EmailTextSectionProps {
  emailKey: EditableEmailKey
  title: string
  description: string
  value: InviteEmailText
  onChange: (value: InviteEmailText) => void
  onPreview: () => void
}

/** Subject, heading, paragraphs, (button) and sign-off of one automatic email. */
export function EmailTextSection({ emailKey, title, description, value, onChange, onPreview }: EmailTextSectionProps) {
  const id = (field: string) => `${emailKey}-${field}`
  const set = <K extends keyof InviteEmailText>(field: K, next: InviteEmailText[K]) => onChange({ ...value, [field]: next })
  const hasButton = emailKey === 'acceptanceInvite'

  return (
    <FormSection title={title} description={description}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-xs">
          You can use{' '}
          {EMAIL_PLACEHOLDERS[emailKey].map(([name, meaning], i) => (
            <span key={name}>
              {i > 0 && ', '}
              <code className="bg-muted rounded px-1" title={meaning}>{`{${name}}`}</code>
            </span>
          ))}
          .
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onPreview}>
          <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
          Preview email
        </Button>
      </div>
      <TextField id={id('subject')} label="Subject" value={value.subject} onChange={(v) => set('subject', v)} />
      <TextField id={id('heading')} label="Heading" value={value.heading} onChange={(v) => set('heading', v)} />
      <p className="text-muted-foreground text-xs">
        Links: paste the web address (https://…) and it becomes a link, or write{' '}
        <code className="bg-muted rounded px-1">[Payment page](https://…)</code> to show the words instead. Works in the
        paragraphs and the sign-off.
      </p>
      <StringListEditor
        idPrefix={id('paragraph')}
        label="Paragraphs"
        noun="Paragraph"
        items={value.paragraphs}
        onChange={(paragraphs) => set('paragraphs', paragraphs)}
        multiline
        max={10}
      />
      {hasButton && (
        <TextField
          id={id('button')}
          label="Button text"
          value={value.buttonLabel}
          onChange={(v) => set('buttonLabel', v)}
          hint="The button opens the rider's private acceptance-letter link."
        />
      )}
      <TextField id={id('signoff')} label="Sign-off" value={value.signOff} onChange={(v) => set('signOff', v)} multiline rows={2} />
    </FormSection>
  )
}
