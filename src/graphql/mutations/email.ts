import { gql } from '@apollo/client'
import { EMAIL_CAMPAIGN_FIELDS } from '../queries/email'

export const SEND_EMAIL_CAMPAIGN = gql`
  ${EMAIL_CAMPAIGN_FIELDS}
  mutation SendEmailCampaign($input: SendEmailCampaignInput!) {
    sendEmailCampaign(input: $input) {
      ...EmailCampaignFields
    }
  }
`

export const RETRY_EMAIL_CAMPAIGN = gql`
  ${EMAIL_CAMPAIGN_FIELDS}
  mutation RetryEmailCampaign($id: ID!) {
    retryEmailCampaign(id: $id) {
      ...EmailCampaignFields
    }
  }
`
