import { Router } from 'express'
import type { MiddlewareFactory } from '../../middleware/middlewareFactory'
import type { EnrollmentController } from './enrollments.controller'
import { enrollSchema } from './enrollments.schemas'

export function createEnrollmentRouter(controller: EnrollmentController, middleware: MiddlewareFactory) {
  const router = Router()
  router.post('/courses/:id/enroll', middleware.authenticate, middleware.requireType('student'), middleware.validate(enrollSchema), controller.enroll)
  router.get('/me/enrollments', middleware.authenticate, middleware.requireType('student'), controller.listMine)
  return router
}
