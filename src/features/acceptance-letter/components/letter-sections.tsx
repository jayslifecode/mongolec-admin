'use client'

import { FormSection } from '@/components/admin'
import type { AcceptanceLetterTemplate } from '../lib/types'
import { LIMITS } from '../lib/validate-template'
import { StringListEditor, TextField, ToggleField } from './fields'

interface SectionProps<K extends keyof AcceptanceLetterTemplate> {
  value: AcceptanceLetterTemplate[K]
  onChange: (value: AcceptanceLetterTemplate[K]) => void
}

export function LetterSection({ value, onChange }: SectionProps<'letter'>) {
  return (
    <FormSection title="Step 1: The letter" description="What the rider reads first.">
      <TextField id="letter-title" label="Heading" value={value.title} onChange={(title) => onChange({ ...value, title })} />
      <StringListEditor
        idPrefix="letter-paragraph"
        label="Paragraphs"
        noun="Paragraph"
        items={value.paragraphs}
        multiline
        max={LIMITS.paragraphs.max}
        onChange={(paragraphs) => onChange({ ...value, paragraphs })}
      />
      <TextField
        id="letter-signoff"
        label="Sign-off"
        value={value.signOff}
        multiline
        rows={2}
        hint="A new line starts a new line in the letter."
        onChange={(signOff) => onChange({ ...value, signOff })}
      />
    </FormSection>
  )
}

export function CommitmentSection({ value, onChange }: SectionProps<'commitment'>) {
  return (
    <FormSection title="Step 2: Letter of commitment" description="Amounts and dates can use placeholders such as {deposit}.">
      <TextField id="commitment-intro" label="Introduction" value={value.intro} multiline onChange={(intro) => onChange({ ...value, intro })} />
      <StringListEditor
        idPrefix="commitment-item"
        label="Commitments (bullet points)"
        noun="Commitment"
        items={value.items}
        multiline
        max={LIMITS.commitmentItems.max}
        onChange={(items) => onChange({ ...value, items })}
      />
      <StringListEditor
        idPrefix="commitment-payment"
        label="Payment and refund paragraphs"
        noun="Payment paragraph"
        items={value.payment}
        multiline
        onChange={(payment) => onChange({ ...value, payment })}
      />
      <TextField
        id="commitment-agreement"
        label="Agreement checkbox text"
        value={value.agreement}
        multiline
        rows={2}
        onChange={(agreement) => onChange({ ...value, agreement })}
      />
    </FormSection>
  )
}

export function LiabilitySection({ value, onChange }: SectionProps<'liability'>) {
  return (
    <FormSection title="Liability agreement" description="The checkbox sentence reads: before + link text + after.">
      <TextField
        id="liability-url"
        label="Document link"
        value={value.documentUrl}
        hint="A full https:// link, or a site path starting with /"
        onChange={(documentUrl) => onChange({ ...value, documentUrl })}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TextField id="liability-before" label="Text before the link" value={value.agreementBefore} multiline rows={2} onChange={(agreementBefore) => onChange({ ...value, agreementBefore })} />
        <TextField id="liability-link" label="Link text" value={value.linkText} onChange={(linkText) => onChange({ ...value, linkText })} />
        <TextField id="liability-after" label="Text after the link" value={value.agreementAfter} multiline rows={2} onChange={(agreementAfter) => onChange({ ...value, agreementAfter })} />
      </div>
    </FormSection>
  )
}

export function PhotoBioSection({ value, onChange }: SectionProps<'photoBio'>) {
  return (
    <FormSection title="Step 3: Photo and bio">
      <TextField id="photobio-intro" label="Introduction" value={value.intro} multiline onChange={(intro) => onChange({ ...value, intro })} />
      <ToggleField
        id="photobio-required"
        label="Riders must add a photo and bio"
        description="Off: riders can skip them, and the form marks both as optional."
        checked={value.required}
        onChange={(required) => onChange({ ...value, required })}
      />
    </FormSection>
  )
}
