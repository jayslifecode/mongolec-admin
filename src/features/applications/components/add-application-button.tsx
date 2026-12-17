'use client'

import { useId, useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'
import { Loader2, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ADD_APPLICATION_MANUALLY } from '@/graphql/mutations/applications'
import {
  manualApplicationProblems,
  toManualApplicationInput,
  type ManualApplicationForm,
  type RallyChoice,
} from '../lib/manual-application'

interface AddResult {
  addApplicationManually: { acceptanceEmailSent: boolean; application: { id: string; status: string } }
}

interface AddApplicationButtonProps {
  rallies: RallyChoice[]
  defaultRallyId?: string
  onAdded: () => void
}

type PersonField = 'firstName' | 'lastName' | 'email' | 'phone' | 'country'

const PERSON_FIELDS: Array<{ field: PersonField; label: string; type?: string; autoComplete?: string }> = [
  { field: 'firstName', label: 'First name', autoComplete: 'off' },
  { field: 'lastName', label: 'Last name', autoComplete: 'off' },
  { field: 'email', label: 'Email', type: 'email', autoComplete: 'off' },
  { field: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'off' },
  { field: 'country', label: 'Country (optional)', autoComplete: 'off' },
]

const emptyForm = (rallyId: string, approve = true): ManualApplicationForm => ({
  rallyId,
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  country: '',
  approve,
})

function announce(name: string, approved: boolean, emailSent: boolean): void {
  if (!approved) toast.success(`${name} added as Pending.`)
  else if (emailSent) toast.success(`${name} added and approved. The acceptance letter link was emailed.`)
  else
    toast.warning(
      `${name} added and approved, but the email could not be sent. Open the application and use "Resend acceptance email".`
    )
}

/**
 * Adds an application by hand (feedback 2026-12-17: former riders say they are coming without
 * filling in the form). Approving at once emails them the acceptance letter link, like Approve.
 */
export function AddApplicationButton({ rallies, defaultRallyId, onAdded }: AddApplicationButtonProps) {
  const initialRally = defaultRallyId && rallies.some((r) => r.id === defaultRallyId) ? defaultRallyId : ''
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState<ManualApplicationForm>(() => emptyForm(initialRally))
  const [showProblems, setShowProblems] = useState(false)
  const [add, { loading }] = useMutation<AddResult>(ADD_APPLICATION_MANUALLY)
  const baseId = useId()
  const problemsId = `${baseId}-problems`
  const problems = manualApplicationProblems(form)

  const set = <K extends keyof ManualApplicationForm>(field: K, value: ManualApplicationForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }))

  const open = () => {
    if (!form.rallyId && initialRally) set('rallyId', initialRally)
    setIsOpen(true)
  }

  const close = (next: boolean) => {
    setIsOpen(next)
    if (!next) setShowProblems(false)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (problems.length > 0) {
      setShowProblems(true)
      return
    }
    const data = toManualApplicationInput(form)
    try {
      const { data: result } = await add({ variables: { data } })
      const added = result?.addApplicationManually
      announce(`${data.firstName} ${data.lastName}`, data.approve, added?.acceptanceEmailSent === true)
      // Keep the rally and the approve choice for the next rider.
      setForm(emptyForm(form.rallyId, form.approve))
      close(false)
      onAdded()
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : 'Could not add the application')
    }
  }

  return (
    <>
      <Button type="button" size="sm" onClick={open}>
        <UserPlus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
        Add application
      </Button>
      <Dialog open={isOpen} onOpenChange={close}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>Add an application</DialogTitle>
              <DialogDescription>
                For riders who join without filling in the form, such as former riders. They get no &quot;application
                received&quot; email. For a former rider, type the name exactly as on their rider profile, so the rally is
                added to that profile.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label htmlFor={`${baseId}-rally`}>Rally</Label>
              <Select value={form.rallyId} onValueChange={(value) => set('rallyId', value)}>
                <SelectTrigger id={`${baseId}-rally`} className="w-full">
                  <SelectValue placeholder="Choose a rally" />
                </SelectTrigger>
                <SelectContent>
                  {rallies.map((rally) => (
                    <SelectItem key={rally.id} value={rally.id}>
                      {rally.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {PERSON_FIELDS.map(({ field, label, type, autoComplete }) => (
                <div key={field} className={field === 'email' ? 'space-y-1.5 sm:col-span-2' : 'space-y-1.5'}>
                  <Label htmlFor={`${baseId}-${field}`}>{label}</Label>
                  <Input
                    id={`${baseId}-${field}`}
                    type={type ?? 'text'}
                    value={form[field]}
                    maxLength={field === 'phone' ? 50 : 100}
                    autoComplete={autoComplete}
                    onChange={(e) => set(field, e.target.value)}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-lg border p-3">
              <Checkbox
                id={`${baseId}-approve`}
                checked={form.approve}
                onCheckedChange={(checked) => set('approve', checked === true)}
                className="mt-0.5"
              />
              <div className="space-y-0.5">
                <Label htmlFor={`${baseId}-approve`}>Approve now and email the acceptance letter link</Label>
                <p className="text-muted-foreground text-xs">Untick to add as Pending and approve later.</p>
              </div>
            </div>

            {showProblems && problems.length > 0 && (
              <ul id={problemsId} role="alert" className="text-destructive list-disc space-y-0.5 pl-5 text-sm">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                Add
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
