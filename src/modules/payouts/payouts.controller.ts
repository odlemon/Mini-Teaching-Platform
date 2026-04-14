import type { Request, Response } from 'express'
import { paramId, sendCreated, sendOk } from '../../shared/http'
import type { PayoutService } from './payouts.service'

export function createPayoutController(payoutService: PayoutService) {
  return {
    getBalance: (req: Request, res: Response) => {
      const data = payoutService.getBalance(req.user!.userId)
      sendOk(res, data)
    },
    createRequest: (req: Request, res: Response) => {
      const data = payoutService.createRequest(req.user!.userId)
      sendCreated(res, data)
    },
    listRequests: (req: Request, res: Response) => {
      const status = req.query.status as 'pending' | 'approved' | 'rejected' | undefined
      const instructorId = req.query.instructorId as string | undefined
      const data = payoutService.listRequests(req.user!, { instructorId, status })
      sendOk(res, data)
    },
    approveRequest: (req: Request, res: Response) => {
      const data = payoutService.approveRequest(paramId(req.params), req.user!.userId)
      sendOk(res, data)
    },
    rejectRequest: (req: Request, res: Response) => {
      const data = payoutService.rejectRequest(paramId(req.params), req.user!.userId)
      sendOk(res, data)
    }
  }
}

export type PayoutController = ReturnType<typeof createPayoutController>
