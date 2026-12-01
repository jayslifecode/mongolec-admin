import { describe, expect, test } from 'vitest'
import { assertDeleted } from './delete-result'

describe('assertDeleted', () => {
  test('passes when the mutation returned true', () => {
    expect(() => assertDeleted({ data: { deleteNewsArticle: true } }, 'deleteNewsArticle', 'fail')).not.toThrow()
  })

  test('throws the fallback message when the mutation returned false', () => {
    expect(() => assertDeleted({ data: { deleteNewsArticle: false } }, 'deleteNewsArticle', 'Failed to delete article')).toThrow(
      'Failed to delete article'
    )
  })

  test('throws when there is no data', () => {
    expect(() => assertDeleted({ data: undefined }, 'deleteNewsArticle', 'nope')).toThrow('nope')
  })

  test('throws the GraphQL error message when the result carries an error', () => {
    expect(() =>
      assertDeleted({ data: { deleteNewsArticle: true }, error: new Error('Not authorised') }, 'deleteNewsArticle', 'fail')
    ).toThrow('Not authorised')
  })
})
