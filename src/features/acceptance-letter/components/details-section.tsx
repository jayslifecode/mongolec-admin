'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormSection } from '@/components/admin'
import type { AcceptanceLetterTemplate, RoomingOption } from '../lib/types'
import { LIMITS } from '../lib/validate-template'
import { moveItem, optionValueFromLabel, relabelRoomingOption, removeAt, replaceAt } from '../lib/list-helpers'
import { useRowKeys } from './use-row-keys'
import { RowControls, StringListEditor, TextField, ToggleField } from './fields'

type Details = AcceptanceLetterTemplate['details']
type DetailKey = keyof Details

interface DetailsSectionProps {
  value: Details
  onChange: (value: Details) => void
  /** Rooming option values that were already saved; these never change. */
  savedRoomingValues: ReadonlySet<string>
}

const REQUIRED_NOTE = 'Riders must fill this in when it is on.'
const OPTIONAL_NOTE = 'Always optional for riders.'

interface FieldCardProps {
  id: string
  title: string
  note: string
  enabled: boolean
  label: string
  onToggle: (enabled: boolean) => void
  onLabel: (label: string) => void
  children?: React.ReactNode
}

function FieldCard({ id, title, note, enabled, label, onToggle, onLabel, children }: FieldCardProps) {
  return (
    <div className="border-border space-y-3 rounded-lg border p-4">
      <ToggleField id={`${id}-enabled`} label={title} description={note} checked={enabled} onChange={onToggle} />
      {enabled && (
        <div className="space-y-4">
          <TextField id={`${id}-label`} label="Question shown to the rider" value={label} onChange={onLabel} />
          {children}
        </div>
      )}
    </div>
  )
}

export function DetailsSection({ value, onChange, savedRoomingValues }: DetailsSectionProps) {
  const patch = <K extends DetailKey>(key: K, change: Partial<Details[K]>) =>
    onChange({ ...value, [key]: { ...value[key], ...change } })

  const simple = (key: 'shippingAddress' | 'roommatePreference' | 'passport' | 'questions', title: string, note: string) => (
    <FieldCard
      id={`detail-${key}`}
      title={title}
      note={note}
      enabled={value[key].enabled}
      label={value[key].label}
      onToggle={(enabled) => patch(key, { enabled })}
      onLabel={(label) => patch(key, { label })}
    />
  )

  const rooming = value.roomingPreference
  const rows = useRowKeys(rooming.options.length)
  const setRoomingOptions = (options: RoomingOption[]) => patch('roomingPreference', { options })

  return (
    <FormSection title="Step 4: Details" description="Switch off anything you do not need to ask this year.">
      {simple('shippingAddress', 'Shipping address', REQUIRED_NOTE)}

      <FieldCard
        id="detail-tshirt"
        title="T-shirt size"
        note={REQUIRED_NOTE}
        enabled={value.tshirtSize.enabled}
        label={value.tshirtSize.label}
        onToggle={(enabled) => patch('tshirtSize', { enabled })}
        onLabel={(label) => patch('tshirtSize', { label })}
      >
        <StringListEditor
          idPrefix="tshirt-option"
          label="Sizes"
          noun="Size"
          items={value.tshirtSize.options}
          max={LIMITS.tshirtOptions.max}
          onChange={(options) => patch('tshirtSize', { options })}
        />
      </FieldCard>

      <FieldCard
        id="detail-dietary"
        title="Dietary restrictions"
        note={REQUIRED_NOTE}
        enabled={value.dietaryRestrictions.enabled}
        label={value.dietaryRestrictions.label}
        onToggle={(enabled) => patch('dietaryRestrictions', { enabled })}
        onLabel={(label) => patch('dietaryRestrictions', { label })}
      >
        <TextField
          id="detail-dietary-placeholder"
          label="Hint inside the box"
          value={value.dietaryRestrictions.placeholder}
          onChange={(placeholder) => patch('dietaryRestrictions', { placeholder })}
        />
      </FieldCard>

      <FieldCard
        id="detail-rooming"
        title="Rooming preference"
        note={REQUIRED_NOTE}
        enabled={rooming.enabled}
        label={rooming.label}
        onToggle={(enabled) => patch('roomingPreference', { enabled })}
        onLabel={(label) => patch('roomingPreference', { label })}
      >
        <div className="space-y-2">
          <p className="text-sm font-medium">Options</p>
          {rooming.options.map((option, index) => (
            <div key={rows.keys[index]} className="border-border flex items-start gap-1 rounded-md border p-3">
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  id={`rooming-label-${index}`}
                  label="Name"
                  value={option.label}
                  hint={`Saved as ${option.value}`}
                  onChange={(label) => setRoomingOptions(relabelRoomingOption(rooming.options, index, label, savedRoomingValues))}
                />
                <TextField
                  id={`rooming-description-${index}`}
                  label="Description"
                  value={option.description}
                  onChange={(description) => setRoomingOptions(replaceAt(rooming.options, index, { ...option, description }))}
                />
              </div>
              <RowControls
                index={index}
                count={rooming.options.length}
                noun="Rooming option"
                onMove={(delta) => {
                  rows.moved(index, delta)
                  setRoomingOptions(moveItem(rooming.options, index, delta))
                }}
                onRemove={() => {
                  rows.removed(index)
                  setRoomingOptions(removeAt(rooming.options, index))
                }}
              />
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rooming.options.length >= LIMITS.roomingOptions.max}
            onClick={() => {
              rows.added()
              setRoomingOptions([
                ...rooming.options,
                { value: optionValueFromLabel('', rooming.options.map((o) => o.value)), label: '', description: '' },
              ])
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add option
          </Button>
        </div>
      </FieldCard>

      {simple('roommatePreference', 'Preferred roommate', OPTIONAL_NOTE)}
      {simple('passport', 'Passport copy', OPTIONAL_NOTE)}
      {simple('questions', 'Questions for the team', OPTIONAL_NOTE)}
    </FormSection>
  )
}
