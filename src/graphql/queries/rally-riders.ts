import { gql } from '@apollo/client'

const RALLY_RIDER_LINK_FIELDS = gql`
  fragment RallyRiderLinkFields on RallyParticipantLink {
    year
    role
    participant {
      id
      firstName
      lastName
      slug
      photo
      rallyCount
    }
  }
`

export const GET_RALLY_RIDERS = gql`
  ${RALLY_RIDER_LINK_FIELDS}
  query GetRallyRiders($id: ID!) {
    getRally(id: $id) {
      id
      participants {
        ...RallyRiderLinkFields
      }
    }
  }
`

export const ADD_RIDERS_TO_RALLY = gql`
  ${RALLY_RIDER_LINK_FIELDS}
  mutation AddRidersToRally($rallyId: ID!, $participantIds: [ID!]!) {
    addRidersToRally(rallyId: $rallyId, participantIds: $participantIds) {
      id
      participants {
        ...RallyRiderLinkFields
      }
    }
  }
`

export const REMOVE_RIDER_FROM_RALLY = gql`
  ${RALLY_RIDER_LINK_FIELDS}
  mutation RemoveRiderFromRally($rallyId: ID!, $participantId: ID!) {
    removeRiderFromRally(rallyId: $rallyId, participantId: $participantId) {
      id
      participants {
        ...RallyRiderLinkFields
      }
    }
  }
`

export const SEARCH_RIDERS = gql`
  query SearchRiders($search: String, $limit: Int) {
    getParticipants(search: $search, limit: $limit) {
      participants {
        id
        firstName
        lastName
        photo
        rallyCount
      }
    }
  }
`
