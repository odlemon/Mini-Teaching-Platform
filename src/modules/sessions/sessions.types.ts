export type SessionStatus = 'scheduled' | 'completed' | 'paid'

export interface Session {
  id: string
  courseId: string
  instructorId: string
  scheduledAt: string
  durationMins: number
  status: SessionStatus
  payoutRequestId: string | null
  createdAt: string
}
