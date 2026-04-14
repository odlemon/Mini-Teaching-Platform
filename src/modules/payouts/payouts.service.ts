import { ConflictError, ForbiddenError } from '../../lib/errors'
import type { Logger } from '../../lib/logger'
import { ensureFound, ensureStatus } from '../../shared/guards'
import type { PayoutRepository } from './payouts.repository'

export function createPayoutService(payoutRepo: PayoutRepository, logger: Logger) {
  return {
    getBalance(instructorId: string) {
      const eligible = payoutRepo.getEligibleSessions(instructorId)
      const balance = eligible.reduce((sum, row) => sum + row.coursePrice, 0)
      return { balance }
    },
    createRequest(instructorId: string) {
      const eligible = payoutRepo.getEligibleSessions(instructorId)
      const sessionIds = eligible.map((x) => x.sessionId)
      const amount = eligible.reduce((sum, row) => sum + row.coursePrice, 0)
      if (!sessionIds.length) {
        throw new ConflictError('No completed unpaid sessions available')
      }
      const request = payoutRepo.createRequest(instructorId, amount, sessionIds)
      logger.info('payout.requested', { instructorId, amount, sessionCount: sessionIds.length })
      return request
    },
    listRequests(requestingUser: { userId: string; role: 'admin' | 'user'; type: 'student' | 'instructor' | null }, query: { instructorId?: string; status?: 'pending' | 'approved' | 'rejected' }) {
      if (requestingUser.role === 'admin') {
        return payoutRepo.listRequests(query)
      }
      if (requestingUser.type !== 'instructor') {
        throw new ForbiddenError()
      }
      return payoutRepo.listRequests({ instructorId: requestingUser.userId, status: query.status })
    },
    approveRequest(requestId: string, adminId: string) {
      const request = ensureFound(payoutRepo.findById(requestId), 'Payout request not found')
      ensureStatus(request.status, 'pending', 'Payout request is not pending')
      payoutRepo.approveRequest(request.id, request.sessionIds)
      logger.info('payout.approved', { requestId: request.id, adminId })
      return payoutRepo.findById(request.id)!
    },
    rejectRequest(requestId: string, adminId: string) {
      const request = ensureFound(payoutRepo.findById(requestId), 'Payout request not found')
      ensureStatus(request.status, 'pending', 'Payout request is not pending')
      payoutRepo.rejectRequest(request.id, request.sessionIds)
      logger.info('payout.rejected', { requestId: request.id, adminId })
      return payoutRepo.findById(request.id)!
    }
  }
}

export type PayoutService = ReturnType<typeof createPayoutService>
