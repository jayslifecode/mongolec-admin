export interface RallyRider {
  id: string
  firstName: string
  lastName: string
  slug?: string | null
  photo?: string | null
  rallyCount?: number | null
}

export interface RallyRiderLink {
  year?: number | null
  role?: string | null
  participant: RallyRider
}

export function riderName(rider: Pick<RallyRider, 'firstName' | 'lastName'>): string {
  return `${rider.firstName} ${rider.lastName}`.trim()
}
