import { gql } from '@apollo/client'
import { APPLICATION_EMAIL_SETTINGS_FIELDS } from '@/graphql/queries/application-emails'

export const UPDATE_APPLICATION_EMAIL_SETTINGS = gql`
  ${APPLICATION_EMAIL_SETTINGS_FIELDS}
  mutation UpdateApplicationEmailSettings($settings: JSON!) {
    updateApplicationEmailSettings(settings: $settings) {
      ...ApplicationEmailSettingsFields
    }
  }
`

export const RESET_APPLICATION_EMAIL_SETTINGS = gql`
  ${APPLICATION_EMAIL_SETTINGS_FIELDS}
  mutation ResetApplicationEmailSettings {
    resetApplicationEmailSettings {
      ...ApplicationEmailSettingsFields
    }
  }
`

/** Emails one application to colleagues; returns the cleaned-up addresses it went to. */
export const SEND_APPLICATION_TO_TEAM = gql`
  mutation SendApplicationToTeam($applicationId: ID!, $to: [String!]!, $note: String) {
    sendApplicationToTeam(applicationId: $applicationId, to: $to, note: $note) {
      sentTo
    }
  }
`
