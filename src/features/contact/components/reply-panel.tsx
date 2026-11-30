'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FormField, FormSection } from '@/components/admin'
import { REPLY_TO_CONTACT_MESSAGE } from '@/graphql/mutations/contact'
import { defaultReplySubject, validateReply, type ReplyErrors } from '../lib/reply-schema'

export interface ContactReply {
  id: string
  subject: string
  body: string
  createdAt: string
  sentBy: { id: string; firstName: string; lastName: string } | null
}

interface ReplyPanelProps {
  messageId: string
  messageSubject: string
  senderEmail: string
  replies: ContactReply[]
}

const formatWhen = (value: string) =>
  new Date(value).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export function ReplyPanel({ messageId, messageSubject, senderEmail, replies }: ReplyPanelProps) {
  const [subject, setSubject] = useState(defaultReplySubject(messageSubject))
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState<ReplyErrors>({})
  const [sendError, setSendError] = useState<string | null>(null)

  const [reply, { loading: isSending }] = useMutation(REPLY_TO_CONTACT_MESSAGE)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSendError(null)
    const checked = validateReply({ subject, body })
    if ('errors' in checked) {
      setErrors(checked.errors)
      return
    }
    setErrors({})
    try {
      const result = await reply({ variables: { id: messageId, ...checked.data } })
      if (result.error) throw result.error
      setBody('')
      toast.success('Reply sent')
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'The reply could not be sent. Please try again.')
    }
  }

  return (
    <FormSection title="Reply" description={`Your reply is emailed to ${senderEmail}`}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField id="reply-subject" label="Subject" required error={errors.subject}>
          {(props) => <Input {...props} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} />}
        </FormField>
        <FormField id="reply-body" label="Message" required error={errors.body}>
          {(props) => <Textarea {...props} rows={6} value={body} onChange={(e) => setBody(e.target.value)} />}
        </FormField>
        <div aria-live="polite">
          {sendError && <p role="alert" className="text-destructive text-sm">{sendError}</p>}
        </div>
        <Button type="submit" size="sm" disabled={isSending}>
          <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          {isSending ? 'Sending…' : 'Send reply'}
        </Button>
      </form>

      <div className="border-border mt-6 border-t pt-4">
        <h3 className="mb-3 text-sm font-semibold">Earlier replies</h3>
        {replies.length === 0 ? (
          <p className="text-muted-foreground text-sm">No replies yet.</p>
        ) : (
          <ul className="space-y-3">
            {replies.map((r) => (
              <li key={r.id} className="border-border bg-muted/40 rounded-lg border p-3">
                <div className="text-muted-foreground text-xs">
                  {r.sentBy ? `${r.sentBy.firstName} ${r.sentBy.lastName}` : 'Someone'} · {formatWhen(r.createdAt)}
                </div>
                <div className="mt-1 text-sm font-medium">{r.subject}</div>
                <p className="mt-1 text-sm whitespace-pre-wrap">{r.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </FormSection>
  )
}
