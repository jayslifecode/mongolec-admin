import { gql } from '@apollo/client'
import { PAGINATION_FIELDS } from '../fragments/pagination'

export const EMAIL_CAMPAIGN_FIELDS = gql`
  fragment EmailCampaignFields on EmailCampaign {
    id
    templateId
    templateName
    subject
    audience
    tenantId
    tenantName
    status
    recipientCount
    sentCount
    failedCount
    skippedCount
    createdAt
    completedAt
    errorMessage
    sentBy {
      id
      firstName
      lastName
    }
  }
`

export const GET_EMAIL_TEMPLATES = gql`
  query GetEmailTemplates {
    emailTemplates {
      id
      name
      alias
      status
      updatedAt
    }
  }
`

export const GET_EMAIL_TEMPLATE = gql`
  query GetEmailTemplate($id: ID!) {
    emailTemplate(id: $id) {
      id
      name
      subject
      html
      variables
      hasUnsubscribeLink
    }
  }
`

export const GET_EMAIL_RECIPIENTS = gql`
  query GetEmailRecipients($filter: EmailAudienceFilter!) {
    emailRecipients(filter: $filter) {
      recipients {
        email
        firstName
        lastName
        tenantId
        tenantName
        sources
        optedOut
      }
      total
      optedOutCount
    }
  }
`

export const GET_EMAIL_CAMPAIGNS = gql`
  ${EMAIL_CAMPAIGN_FIELDS}
  ${PAGINATION_FIELDS}
  query GetEmailCampaigns($page: Int, $limit: Int) {
    emailCampaigns(page: $page, limit: $limit) {
      campaigns {
        ...EmailCampaignFields
      }
      pagination {
        ...PaginationFields
      }
    }
  }
`

export const GET_EMAIL_CAMPAIGN = gql`
  ${EMAIL_CAMPAIGN_FIELDS}
  query GetEmailCampaign($id: ID!) {
    emailCampaign(id: $id) {
      ...EmailCampaignFields
      recipients {
        email
        firstName
        status
        error
        sentAt
      }
    }
  }
`
