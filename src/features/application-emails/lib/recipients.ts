/** user@domain.tld with a letters-only top-level domain of 2+ characters (same rule as the backend). */
const EMAIL_ADDRESS = /^[^\s@,;<>]+@[^\s@,;<>]+\.[A-Za-z]{2,}$/

export function isEmailAddress(value: string): boolean {
  return EMAIL_ADDRESS.test(value)
}

export interface ParsedRecipients {
  recipients: string[]
  invalid: string[]
}

/** Addresses typed with commas, semicolons, spaces or new lines: lower-case, each once; the rest are `invalid`. */
export function parseRecipients(text: string): ParsedRecipients {
  const items = [...new Set(text.split(/[\s,;]+/).map((item) => item.trim().toLowerCase()).filter(Boolean))]
  return { recipients: items.filter(isEmailAddress), invalid: items.filter((item) => !isEmailAddress(item)) }
}
