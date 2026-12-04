import { describe, expect, it } from 'vitest'
import { freshRowKeys, moveRowKey, removeRowKey, syncRowKeys } from './row-keys'

describe('row keys', () => {
  it('gives every row its own key', () => {
    expect(new Set(freshRowKeys(5)).size).toBe(5)
  })

  it('keeps keys with their rows when moved or removed', () => {
    const [a, b, c] = freshRowKeys(3)
    expect(moveRowKey([a, b, c], 0, 1)).toEqual([b, a, c])
    expect(removeRowKey([a, b, c], 1)).toEqual([a, c])
  })

  it('regenerates when the list length no longer matches', () => {
    const keys = freshRowKeys(2)
    expect(syncRowKeys(keys, 2)).toEqual(keys)
    expect(syncRowKeys(keys, 3)).toHaveLength(3)
  })
})
