import { useState } from 'react'
import { freshRowKeys, moveRowKey, newRowKey, removeRowKey, syncRowKeys } from '../lib/row-keys'

/** Stable React keys for an editable list whose rows can be added, removed and moved. */
export function useRowKeys(length: number) {
  const [stored, setStored] = useState(() => freshRowKeys(length))
  const keys = syncRowKeys(stored, length)
  return {
    keys,
    added: () => setStored([...keys, newRowKey()]),
    removed: (index: number) => setStored(removeRowKey(keys, index)),
    moved: (index: number, delta: number) => setStored(moveRowKey(keys, index, delta)),
  }
}
