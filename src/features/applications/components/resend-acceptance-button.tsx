'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { RESEND_ACCEPTANCE_INVITE } from '@/graphql/mutations/applications'

/** Emails the rider their acceptance link again, after a confirmation. */
export function ResendAcceptanceButton({ applicationId }: { applicationId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [resend, { loading }] = useMutation(RESEND_ACCEPTANCE_INVITE)

  const handleConfirm = async () => {
    try {
      await resend({ variables: { applicationId } })
      toast.success('Acceptance email sent')
      setIsOpen(false)
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : 'Could not send the email')
    }
  }

  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={() => setIsOpen(true)}>
        <Mail className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        Resend acceptance email
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Resend the acceptance email?"
        description="The rider gets their private acceptance-letter link again."
        confirmLabel="Send email"
        isPending={loading}
        onConfirm={handleConfirm}
      />
    </>
  )
}
