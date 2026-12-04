import { moveItem, removeAt } from './list-helpers'

let counter = 0

/** A fresh React key for a list row; unrelated to the row's saved id, so typing never remounts it. */
export function newRowKey(): string {
  counter += 1
  return `row-${counter}`
}

export function freshRowKeys(count: number): string[] {
  return Array.from({ length: count }, newRowKey)
}

/** Keys that follow the rows: same length as the list, regenerated if the list changed from outside. */
export function syncRowKeys(keys: readonly string[], length: number): string[] {
  return keys.length === length ? [...keys] : freshRowKeys(length)
}

export const moveRowKey = (keys: readonly string[], index: number, delta: number): string[] => moveItem(keys, index, delta)
export const removeRowKey = (keys: readonly string[], index: number): string[] => removeAt(keys, index)
