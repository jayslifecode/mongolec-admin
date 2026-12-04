import { FormSection } from '@/components/admin'

const PLACEHOLDERS: [string, string][] = [
  ['{first_name}', "The rider's first name (Alex in the preview)"],
  ['{rally}', 'Rally title, e.g. Mongolia 2027'],
  ['{year}', 'Rally start year, e.g. 2027'],
  ['{location}', 'Rally location, e.g. Mongolia'],
  ['{start_city}', "The rally's start city"],
  ['{minimum_contribution}', 'Minimum contribution, e.g. $11,000'],
  ['{deposit}', 'Deposit amount'],
  ['{final_installment}', 'Minimum contribution minus the deposit'],
  ['{non_refundable}', 'Non-refundable amount'],
  ['{final_payment_due}', 'Final payment date, e.g. June 1, 2027'],
]

/** Reference for the placeholders and optional parts that any text in the letter can use. */
export function PlaceholderHelp() {
  return (
    <FormSection title="Placeholders" description="Type these in any text. They are filled in for each rally and rider.">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <tbody className="divide-border divide-y">
            {PLACEHOLDERS.map(([code, meaning]) => (
              <tr key={code}>
                <td className="py-1.5 pr-4 align-top">
                  <code className="bg-muted rounded px-1.5 py-0.5 text-xs">{code}</code>
                </td>
                <td className="text-muted-foreground py-1.5">{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-muted-foreground space-y-2 text-sm">
        <p>
          <strong className="text-foreground">Optional parts.</strong> Text inside{' '}
          <code className="bg-muted rounded px-1 text-xs">{'[[ ... ]]'}</code> is dropped when a placeholder inside it has no
          value for the rally. Example: <code className="bg-muted rounded px-1 text-xs">{'your deposit[[ of {deposit}]].'}</code>
        </p>
        <p>
          <strong className="text-foreground">Alternatives.</strong>{' '}
          <code className="bg-muted rounded px-1 text-xs">{'[[A||B]]'}</code> shows A when all its placeholders have values,
          otherwise B (B can be empty).
        </p>
      </div>
    </FormSection>
  )
}
