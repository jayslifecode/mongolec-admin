import { DetailField } from '@/components/admin'
import { builtInAnswerRows, customAnswerList } from '@/features/applications/lib/acceptance-answers'
import type { AcceptanceDetail } from './acceptance-panel'

/** What the rider typed on the Details step: built-in answers, then the team's own questions. */
export function AcceptanceAnswersGrid({ acceptance }: { acceptance: AcceptanceDetail }) {
  const builtIn = builtInAnswerRows(acceptance)
  const custom = customAnswerList(acceptance.customAnswers)
  const contact = [
    <DetailField key="name" label="Name on letter" value={`${acceptance.firstName} ${acceptance.lastName}`} />,
    <DetailField key="email" label="Email" value={acceptance.email} />,
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {contact}
        {builtIn.map((r) => (
          <DetailField key={r.label} label={r.label} value={r.isLongText ? <span className="whitespace-pre-wrap">{r.value}</span> : r.value} />
        ))}
      </div>
      {custom.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" data-acceptance-custom-answers>
          {custom.map((a) => (
            <DetailField key={a.id} label={a.label} value={a.answer && <span className="whitespace-pre-wrap">{a.answer}</span>} />
          ))}
        </div>
      )}
    </div>
  )
}
