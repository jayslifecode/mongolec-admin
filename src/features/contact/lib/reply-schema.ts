import { z } from 'zod'

export const replySchema = z.object({
  subject: z.string().trim().min(1, 'Enter a subject').max(200, 'Keep the subject under 200 characters'),
  body: z.string().trim().min(1, 'Write a reply').max(10000, 'Keep the reply under 10,000 characters'),
})

export type ReplyValues = z.infer<typeof replySchema>
export type ReplyErrors = Partial<Record<keyof ReplyValues, string>>

/** The subject a reply starts with: "Re: <subject>", without stacking "Re: Re:". */
export function defaultReplySubject(subject: string): string {
  const trimmed = subject.trim()
  return /^re:\s/i.test(trimmed) ? trimmed : `Re: ${trimmed}`
}

export function validateReply(values: ReplyValues): { data: ReplyValues } | { errors: ReplyErrors } {
  const result = replySchema.safeParse(values)
  if (result.success) return { data: result.data }
  const errors: ReplyErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ReplyValues
    if (!errors[key]) errors[key] = issue.message
  }
  return { errors }
}
