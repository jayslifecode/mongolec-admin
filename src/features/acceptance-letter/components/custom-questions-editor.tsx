'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { FormSection } from '@/components/admin'
import { QUESTION_TYPE_LABELS, isChoiceType, type CustomQuestion, type QuestionType } from '../lib/types'
import { LIMITS } from '../lib/validate-template'
import { moveItem, newQuestion, relabelQuestion, removeAt, replaceAt } from '../lib/list-helpers'
import { useRowKeys } from './use-row-keys'
import { RowControls, StringListEditor, TextField, ToggleField } from './fields'

interface CustomQuestionsEditorProps {
  value: CustomQuestion[]
  onChange: (value: CustomQuestion[]) => void
  /** Question ids that were already saved; these never change. */
  savedIds: ReadonlySet<string>
}

export function CustomQuestionsEditor({ value, onChange, savedIds }: CustomQuestionsEditorProps) {
  const rows = useRowKeys(value.length)
  const update = (index: number, change: Partial<CustomQuestion>) =>
    onChange(replaceAt(value, index, { ...value[index], ...change }))

  const changeType = (index: number, type: QuestionType) => {
    const current = value[index]
    const options = isChoiceType(type) ? (current.options.length ? current.options : ['', '']) : []
    update(index, { type, options })
  }

  return (
    <FormSection title="Your own questions" description="Shown after the built-in fields on the Details step.">
      {value.length === 0 && <p className="text-muted-foreground text-sm">No custom questions.</p>}
      {value.map((question, index) => (
        <div key={rows.keys[index]} className="border-border space-y-4 rounded-lg border p-4">
          <div className="flex items-start gap-1">
            <div className="flex-1">
              <TextField
                id={`question-label-${index}`}
                label="Question"
                value={question.label}
                hint={`Saved as "${question.id}"${savedIds.has(question.id) ? ' (fixed)' : ''}`}
                onChange={(label) => onChange(relabelQuestion(value, index, label, savedIds))}
              />
            </div>
            <RowControls
              index={index}
              count={value.length}
              noun="Question"
              onMove={(delta) => {
                rows.moved(index, delta)
                onChange(moveItem(value, index, delta))
              }}
              onRemove={() => {
                rows.removed(index)
                onChange(removeAt(value, index))
              }}
            />
          </div>
          <TextField
            id={`question-help-${index}`}
            label="Help text (optional)"
            value={question.helpText ?? ''}
            onChange={(helpText) => update(index, { helpText })}
          />
          <div className="space-y-1.5">
            <Label htmlFor={`question-type-${index}`}>Answer type</Label>
            <Select value={question.type} onValueChange={(type) => changeType(index, type as QuestionType)}>
              <SelectTrigger id={`question-type-${index}`} className="w-full sm:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(QUESTION_TYPE_LABELS).map(([type, label]) => (
                  <SelectItem key={type} value={type}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {isChoiceType(question.type) && (
            <StringListEditor
              idPrefix={`question-${index}-option`}
              label="Choices"
              noun="Choice"
              items={question.options}
              max={LIMITS.choiceOptions.max}
              onChange={(options) => update(index, { options })}
            />
          )}
          <ToggleField
            id={`question-required-${index}`}
            label="Required"
            checked={question.required}
            onChange={(required) => update(index, { required })}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={value.length >= LIMITS.customQuestions.max}
        onClick={() => {
          rows.added()
          onChange([...value, newQuestion(value.map((q) => q.id))])
        }}
      >
        <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
        Add question
      </Button>
    </FormSection>
  )
}
