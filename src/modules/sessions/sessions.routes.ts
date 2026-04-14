import { Router } from 'express'
import type { MiddlewareFactory } from '../../middleware/middlewareFactory'
import type { SessionController } from './sessions.controller'
import { completeSessionSchema, createSessionSchema } from './sessions.schemas'

export function createSessionRouter(controller: SessionController, middleware: MiddlewareFactory) {
  const router = Router()
  router.get('/', middleware.authenticate, controller.listMine)
  router.post('/:id/complete', middleware.authenticate, middleware.requireType('instructor'), middleware.validate(completeSessionSchema), controller.complete)
  return router
}

export function createCourseSessionRouter(controller: SessionController, middleware: MiddlewareFactory) {
  const router = Router({ mergeParams: true })
  router.post('/', middleware.authenticate, middleware.requireType('instructor'), middleware.validate(createSessionSchema), controller.createUnderCourse)
  return router
}
