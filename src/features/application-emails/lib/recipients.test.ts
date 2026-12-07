import { describe, expect, it } from 'vitest'
import { parseRecipients } from './recipients'

describe('parseRecipients', () => {
  it('reads addresses typed with commas, semicolons, spaces or new lines, each once and lower-case', () => {
    expect(parseRecipients('Bat@Example.com, sara@example.org;\nbat@example.com  boss@example.net')).toEqual({
      recipients: ['bat@example.com', 'sara@example.org', 'boss@example.net'],
      invalid: [],
    })
  })

  it('lists what is not an email address', () => {
    expect(parseRecipients('bat@example.com, sara, @x.com, a@b.c').invalid).toEqual(['sara', '@x.com', 'a@b.c'])
  })

  it('is empty for blank input', () => {
    expect(parseRecipients('  ')).toEqual({ recipients: [], invalid: [] })
  })
})
