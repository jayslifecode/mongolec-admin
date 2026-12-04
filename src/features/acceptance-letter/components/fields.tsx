'use client'

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { moveItem, removeAt, replaceAt } from '../lib/list-helpers'

interface TextFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  rows?: number
  hint?: string
  placeholder?: string
}

/** A labelled single-line input, or a text area when `multiline`. */
export function TextField({ id, label, value, onChange, multiline, rows = 3, hint, placeholder }: TextFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea id={id} value={value} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </div>
  )
}

interface ToggleFieldProps {
  id: string
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function ToggleField({ id, label, description, checked, onChange }: ToggleFieldProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        {description && <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

interface RowControlsProps {
  index: number
  count: number
  noun: string
  onMove: (delta: number) => void
  onRemove: () => void
}

/** Move up / move down / remove buttons for one row of a list. */
export function RowControls({ index, count, noun, onMove, onRemove }: RowControlsProps) {
  return (
    <div className="flex shrink-0 items-center">
      <Button type="button" variant="ghost" size="icon" disabled={index === 0} aria-label={`Move ${noun} ${index + 1} up`} onClick={() => onMove(-1)}>
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="icon" disabled={index === count - 1} aria-label={`Move ${noun} ${index + 1} down`} onClick={() => onMove(1)}>
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${noun} ${index + 1}`} onClick={onRemove}>
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  )
}

interface StringListEditorProps {
  idPrefix: string
  label: string
  noun: string
  items: string[]
  onChange: (items: string[]) => void
  multiline?: boolean
  max?: number
  addLabel?: string
  hint?: string
}

/** Editor for a list of plain strings: edit, add, remove, move up and down. */
export function StringListEditor({ idPrefix, label, noun, items, onChange, multiline, max, addLabel, hint }: StringListEditorProps) {
  const canAdd = max === undefined || items.length < max
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
      {items.length === 0 && <p className="text-muted-foreground text-xs">None yet.</p>}
      {items.map((item, index) => (
        <div key={index} className="flex items-start gap-1">
          {multiline ? (
            <Textarea
              aria-label={`${noun} ${index + 1}`}
              id={`${idPrefix}-${index}`}
              value={item}
              rows={3}
              onChange={(e) => onChange(replaceAt(items, index, e.target.value))}
            />
          ) : (
            <Input
              aria-label={`${noun} ${index + 1}`}
              id={`${idPrefix}-${index}`}
              value={item}
              onChange={(e) => onChange(replaceAt(items, index, e.target.value))}
            />
          )}
          <RowControls
            index={index}
            count={items.length}
            noun={noun}
            onMove={(delta) => onChange(moveItem(items, index, delta))}
            onRemove={() => onChange(removeAt(items, index))}
          />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" disabled={!canAdd} onClick={() => onChange([...items, ''])}>
        <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
        {addLabel ?? `Add ${noun.toLowerCase()}`}
      </Button>
    </div>
  )
}
