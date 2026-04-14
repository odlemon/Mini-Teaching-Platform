import { Router } from 'express'
import type { MiddlewareFactory } from '../../middleware/middlewareFactory'
import type { PayoutController } from './payouts.controller'
import { createPayoutRequestSchema, resolvePayoutRequestSchema } from './payouts.schemas'

export function createPayoutRouter(controller: PayoutController, middleware: MiddlewareFactory) {
  const router = Router()
  router.get('/balance', middleware.authenticate, middleware.requireType('instructor'), controller.getBalance)
  router.post('/requests', middleware.authenticate, middleware.requireType('instructor'), middleware.validate(createPayoutRequestSchema), controller.createRequest)
  router.get('/requests', middleware.authenticate, controller.listRequests)
  router.post('/requests/:id/approve', middleware.authenticate, middleware.requireRole('admin'), middleware.validate(resolvePayoutRequestSchema), controller.approveRequest)
  router.post('/requests/:id/reject', middleware.authenticate, middleware.requireRole('admin'), middleware.validate(resolvePayoutRequestSchema), controller.rejectRequest)
  return router
}
