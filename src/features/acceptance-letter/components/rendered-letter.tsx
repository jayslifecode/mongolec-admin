import { QUESTION_TYPE_LABELS, type RenderedAcceptanceLetter } from '../lib/types'

const Text = ({ children }: { children: string }) => <p className="whitespace-pre-line text-sm leading-relaxed">{children}</p>

function Field({ label, note, required }: { label: string; note?: string; required?: boolean }) {
  return (
    <li className="border-border rounded-md border px-3 py-2">
      <p className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </p>
      {note && <p className="text-muted-foreground text-xs">{note}</p>}
    </li>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
        Step {number}: {title}
      </h3>
      <div className="border-border space-y-3 rounded-lg border p-4">{children}</div>
    </section>
  )
}

/** Read-only view of a rendered letter, laid out step by step like the rider sees it. */
export function RenderedLetter({ letter }: { letter: RenderedAcceptanceLetter }) {
  const { details } = letter
  return (
    <div className="space-y-6">
      <Step number={1} title="Letter">
        <h2 className="text-lg font-semibold">{letter.letter.title}</h2>
        {letter.letter.paragraphs.map((text, i) => (
          <Text key={i}>{text}</Text>
        ))}
        <Text>{letter.letter.signOff}</Text>
      </Step>

      <Step number={2} title="Commitment">
        <Text>{letter.commitment.intro}</Text>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {letter.commitment.items.map((item, i) => (
            <li key={i} className="whitespace-pre-line">{item}</li>
          ))}
        </ul>
        {letter.commitment.payment.map((text, i) => (
          <Text key={i}>{text}</Text>
        ))}
        <p className="text-sm">[ ] {letter.commitment.agreement}</p>
        <p className="text-sm">
          [ ] {letter.liability.agreementBefore}{' '}
          <span className="underline">{letter.liability.linkText}</span>
          {letter.liability.agreementAfter}
        </p>
        <p className="text-muted-foreground text-xs">Document: {letter.liability.documentUrl}</p>
      </Step>

      <Step number={3} title="Photo & Bio">
        <Text>{letter.photoBio.intro}</Text>
        <ul className="space-y-2">
          {letter.photoBio.required ? (
            <>
              <Field label="Your photo" required />
              <Field label="Your bio" required />
            </>
          ) : (
            <>
              <Field label="Your photo (optional)" />
              <Field label="Your bio (optional)" />
            </>
          )}
        </ul>
      </Step>

      <Step number={4} title="Details">
        <ul className="space-y-2">
          {details.shippingAddress.enabled && <Field label={details.shippingAddress.label} required />}
          {details.tshirtSize.enabled && (
            <Field label={details.tshirtSize.label} note={details.tshirtSize.options.join(', ')} required />
          )}
          {details.dietaryRestrictions.enabled && (
            <Field label={details.dietaryRestrictions.label} note={details.dietaryRestrictions.placeholder} required />
          )}
          {details.roomingPreference.enabled && (
            <Field
              label={details.roomingPreference.label}
              note={details.roomingPreference.options.map((o) => `${o.label}: ${o.description}`).join(' | ')}
              required
            />
          )}
          {details.roommatePreference.enabled && <Field label={details.roommatePreference.label} />}
          {details.passport.enabled && <Field label={details.passport.label} />}
          {details.questions.enabled && <Field label={details.questions.label} />}
          {letter.customQuestions.map((q) => (
            <Field
              key={q.id}
              label={q.label}
              required={q.required}
              note={[q.helpText, QUESTION_TYPE_LABELS[q.type], q.options.join(', ')].filter(Boolean).join(' · ')}
            />
          ))}
        </ul>
      </Step>
    </div>
  )
}
