import { gql } from '@apollo/client'
import { ACCEPTANCE_LETTER_RESULT_FIELDS } from '../queries/acceptance-letter'

export const UPDATE_ACCEPTANCE_LETTER_TEMPLATE = gql`
  ${ACCEPTANCE_LETTER_RESULT_FIELDS}
  mutation UpdateAcceptanceLetterTemplate($template: JSON!) {
    updateAcceptanceLetterTemplate(template: $template) {
      ...AcceptanceLetterResultFields
    }
  }
`

export const RESET_ACCEPTANCE_LETTER_TEMPLATE = gql`
  ${ACCEPTANCE_LETTER_RESULT_FIELDS}
  mutation ResetAcceptanceLetterTemplate {
    resetAcceptanceLetterTemplate {
      ...AcceptanceLetterResultFields
    }
  }
`
