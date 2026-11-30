import { describe, expect, it } from 'vitest'
import { defaultReplySubject, validateReply } from './reply-schema'

describe('reply form', () => {
  it('prefills Re: once', () => {
    expect(defaultReplySubject('Hello')).toBe('Re: Hello')
    expect(defaultReplySubject('Re: Hello')).toBe('Re: Hello')
  })
  it('asks for a subject and a body', () => {
    expect(validateReply({ subject: ' ', body: '' })).toEqual({
      errors: { subject: 'Enter a subject', body: 'Write a reply' },
    })
    expect('data' in validateReply({ subject: 'Re: x', body: 'Thanks' })).toBe(true)
  })
})
