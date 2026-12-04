import { describe, expect, it } from 'vitest'
import {
  moveItem,
  newQuestion,
  optionValueFromLabel,
  questionIdFromLabel,
  relabelQuestion,
  relabelRoomingOption,
} from './list-helpers'

describe('moveItem', () => {
  it('moves an item down and up without changing the input', () => {
    const list = ['a', 'b', 'c']
    expect(moveItem(list, 0, 1)).toEqual(['b', 'a', 'c'])
    expect(moveItem(list, 2, -1)).toEqual(['a', 'c', 'b'])
    expect(list).toEqual(['a', 'b', 'c'])
  })

  it('leaves the list as it is at the edges', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
  })
})

describe('questionIdFromLabel', () => {
  it('makes a lower-case dashed id', () => {
    expect(questionIdFromLabel('Jacket size?')).toBe('jacket-size')
  })

  it('falls back to "question" for labels with no letters', () => {
    expect(questionIdFromLabel('???')).toBe('question')
  })

  it('stays unique and within 40 characters', () => {
    expect(questionIdFromLabel('Jacket size', ['jacket-size'])).toBe('jacket-size-2')
    const long = questionIdFromLabel('x'.repeat(80), ['x'.repeat(40)])
    expect(long).toHaveLength(40)
    expect(long.endsWith('-2')).toBe(true)
  })
})

describe('optionValueFromLabel', () => {
  it('upper-cases and replaces non-alphanumerics with underscores', () => {
    expect(optionValueFromLabel('Twin room (shared)')).toBe('TWIN_ROOM_SHARED')
  })

  it('stays unique', () => {
    expect(optionValueFromLabel('Single', ['SINGLE'])).toBe('SINGLE_2')
  })
})

describe('reserved and long values', () => {
  it('never produces reserved question ids', () => {
    expect(questionIdFromLabel('constructor')).toBe('constructor-q')
    expect(questionIdFromLabel('Prototype')).toBe('prototype-q')
  })

  it('caps option values at 40 characters and never returns empty', () => {
    const long = optionValueFromLabel('a'.repeat(80), ['A'.repeat(40)])
    expect(long.length).toBeLessThanOrEqual(40)
    expect(long).toMatch(/^[A-Z0-9_]{1,40}$/)
    expect(optionValueFromLabel('???')).toBe('OPTION')
    expect(optionValueFromLabel('???', ['OPTION'])).toBe('OPTION_2')
  })
})

describe('relabelQuestion', () => {
  it('regenerates the id of an unsaved question from its label', () => {
    const questions = [newQuestion([])]
    const next = relabelQuestion(questions, 0, 'Jacket size', new Set())
    expect(next[0]).toMatchObject({ label: 'Jacket size', id: 'jacket-size' })
  })

  it('never changes the id of a saved question', () => {
    const questions = [{ ...newQuestion([]), id: 'jacket-size', label: 'Jacket size' }]
    const next = relabelQuestion(questions, 0, 'Coat size', new Set(['jacket-size']))
    expect(next[0]).toMatchObject({ label: 'Coat size', id: 'jacket-size' })
  })

  it('keeps ids unique against the other questions', () => {
    const questions = [
      { ...newQuestion([]), id: 'jacket-size', label: 'Jacket size' },
      newQuestion(['jacket-size']),
    ]
    const next = relabelQuestion(questions, 1, 'Jacket size', new Set(['jacket-size']))
    expect(next[1].id).toBe('jacket-size-2')
  })
})

describe('relabelRoomingOption', () => {
  const saved = new Set(['TWIN'])

  it('keeps a saved value and follows the label for a new one', () => {
    const options = [
      { value: 'TWIN', label: 'Twin', description: '' },
      { value: 'OPTION', label: '', description: '' },
    ]
    expect(relabelRoomingOption(options, 0, 'Shared room', saved)[0].value).toBe('TWIN')
    expect(relabelRoomingOption(options, 1, 'Single room', saved)[1].value).toBe('SINGLE_ROOM')
  })
})
