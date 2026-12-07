'use client'

import { useId, useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'
import { Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SEND_APPLICATION_TO_TEAM } from '@/graphql/mutations/application-emails'
import { parseRecipients } from '@/features/application-emails/lib/recipients'
import { MAX_RECIPIENTS } from '@/features/application-emails/lib/types'

const MAX_NOTE_LENGTH = 2000

interface SendResult {
  sendApplicationToTeam: { sentTo: string[] }
}

/** Problem with what was typed, or null when it can be sent. */
function addressProblem(text: string): string | null {
  const { recipients, invalid } = parseRecipients(text)
  if (invalid.length > 0) return `Not an email address: ${invalid.join(', ')}`
  if (recipients.length === 0) return 'Add at least one email address.'
  if (recipients.length > MAX_RECIPIENTS) return `Add at most ${MAX_RECIPIENTS} email addresses.`
  return null
}

/**
 * Emails this application to colleagues (feedback 2026-12-07: "how do I send an application to a
 * team member?"). They get every answer, plus the note; replies come back to the sender.
 */
export function SendToTeamButton({ applicationId, applicantName }: { applicationId: string; applicantName: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [addresses, setAddresses] = useState('')
  const [note, setNote] = useState('')
  const [showProblem, setShowProblem] = useState(false)
  const [send, { loading }] = useMutation<SendResult>(SEND_APPLICATION_TO_TEAM)
  const addressesId = useId()
  const noteId = useId()
  const problemId = useId()

  const problem = addressProblem(addresses)

  const close = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      setAddresses('')
      setNote('')
      setShowProblem(false)
    }
  }

  const handleSend = async (event: React.FormEvent) => {
    event.preventDefault()
    if (problem) {
      setShowProblem(true)
      return
    }
    try {
      const { data } = await send({
        variables: { applicationId, to: parseRecipients(addresses).recipients, note: note.trim() || null },
      })
      const sentTo = data?.sendApplicationToTeam.sentTo ?? []
      toast.success(`Application sent to ${sentTo.join(', ')}`)
      close(false)
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : 'Could not send the application')
    }
  }

  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={() => setIsOpen(true)}>
        <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        Send to team
      </Button>
      <Dialog open={isOpen} onOpenChange={close}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSend} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>Send {applicantName}&apos;s application</DialogTitle>
              <DialogDescription>
                Everyone you add gets all the answers by email, even without an admin login. Replies come back to you.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <Label htmlFor={addressesId}>Email addresses</Label>
              <Input
                id={addressesId}
                value={addresses}
                onChange={(e) => setAddresses(e.target.value)}
                placeholder="bat@example.com, sara@example.org"
                aria-invalid={showProblem && problem !== null}
                aria-describedby={showProblem && problem ? problemId : undefined}
                autoComplete="off"
              />
              <p className="text-muted-foreground text-xs">Up to {MAX_RECIPIENTS}, separated by commas.</p>
              {showProblem && problem && (
                <p id={problemId} className="text-destructive text-sm" role="alert">
                  {problem}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={noteId}>Note (optional)</Label>
              <Textarea
                id={noteId}
                value={note}
                maxLength={MAX_NOTE_LENGTH}
                rows={3}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Can you check his riding experience?"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
                Send
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
