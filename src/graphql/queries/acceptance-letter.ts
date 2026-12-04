import { gql } from '@apollo/client'

export const ACCEPTANCE_LETTER_RESULT_FIELDS = gql`
  fragment AcceptanceLetterResultFields on AcceptanceLetterTemplateResult {
    template
    defaults
    isDefault
    updatedAt
  }
`

export const GET_ACCEPTANCE_LETTER_TEMPLATE = gql`
  ${ACCEPTANCE_LETTER_RESULT_FIELDS}
  query GetAcceptanceLetterTemplate {
    getAcceptanceLetterTemplate {
      ...AcceptanceLetterResultFields
    }
  }
`

/** Renders the letter for one rally; `template` is the unsaved draft (omit to use the saved one). */
export const PREVIEW_ACCEPTANCE_LETTER = gql`
  query PreviewAcceptanceLetter($rallyId: ID!, $template: JSON) {
    previewAcceptanceLetter(rallyId: $rallyId, template: $template)
  }
`
