export type PayoutStatus = 'pending' | 'approved' | 'rejected'

export interface PayoutRequest {
  id: string
  instructorId: string
  amount: number
  status: PayoutStatus
  sessionIds: string[]
  requestedAt: string
  resolvedAt: string | null
}
