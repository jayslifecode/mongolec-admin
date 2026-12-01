import { gql } from '@apollo/client'

export const UPDATE_CONTACT_MESSAGE_STATUS = gql`
  mutation UpdateContactMessageStatus(
    $id: ID!
    $status: ContactMessageStatus!
  ) {
    changeContactMessageStatus(id: $id, status: $status) {
      id
      status
      updatedAt
    }
  }
`

export const REPLY_TO_CONTACT_MESSAGE = gql`
  mutation ReplyToContactMessage($id: ID!, $subject: String!, $body: String!) {
    replyToContactMessage(id: $id, subject: $subject, body: $body) {
      id
      status
      updatedAt
      replies {
        id
        subject
        body
        createdAt
        sentBy {
          id
          firstName
          lastName
        }
      }
    }
  }
`
