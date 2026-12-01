import { gql } from '@apollo/client'

export const GET_USERS = gql`
  query GetUsers($page: Int, $limit: Int, $search: String, $status: UserStatus, $orderBy: String, $orderDirection: String) {
    getUsers(page: $page, limit: $limit, search: $search, status: $status, orderBy: $orderBy, orderDirection: $orderDirection) {
      users {
        id
        email
        firstName
        lastName
        isActive
        emailVerified
        createdAt
        updatedAt
        approvedAt
        approvedBy
        rejectedAt
        rejectedBy
        rejectionReason
        tenant { id name slug }
        roles { id role { id name } assignedAt }
      }
      pagination {
        page limit total totalPages currentPage perPage hasNextPage hasPreviousPage
      }
    }
  }
`

export const GET_USER_APPROVAL_STATS = gql`
  query GetUserApprovalStats {
    getUserApprovalStats {
      totalUsers
      activeUsers
      pendingUsers
      rejectedUsers
      inactiveUsers
    }
  }
`
