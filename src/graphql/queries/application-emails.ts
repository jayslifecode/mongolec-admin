import { gql } from '@apollo/client'

export const APPLICATION_EMAIL_SETTINGS_FIELDS = gql`
  fragment ApplicationEmailSettingsFields on ApplicationEmailSettingsResult {
    settings
    defaults
    isDefault
    updatedAt
    fallbackRecipient
  }
`

export const GET_APPLICATION_EMAIL_SETTINGS = gql`
  ${APPLICATION_EMAIL_SETTINGS_FIELDS}
  query GetApplicationEmailSettings {
    getApplicationEmailSettings {
      ...ApplicationEmailSettingsFields
    }
  }
`

/** One applicant email for a sample rider; `settings` is the unsaved draft (omit to use the saved one). */
export const PREVIEW_APPLICATION_EMAIL = gql`
  query PreviewApplicationEmail($kind: ApplicationEmailKind!, $settings: JSON) {
    previewApplicationEmail(kind: $kind, settings: $settings) {
      subject
      html
    }
  }
`
