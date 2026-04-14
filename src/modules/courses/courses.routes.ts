import { Router } from 'express'
import type { MiddlewareFactory } from '../../middleware/middlewareFactory'
import type { CourseController } from './courses.controller'
import {
  createCourseSchema,
  publishCourseSchema,
  unpublishCourseSchema,
  updateCourseSchema
} from './courses.schemas'

export function createMeCoursesRouter(
  controller: CourseController,
  middleware: MiddlewareFactory
) {
  const router = Router()
  router.get('/courses', middleware.authenticate, middleware.requireType('instructor'), controller.listMine)
  return router
}

export function createCourseRouter(
  controller: CourseController,
  middleware: MiddlewareFactory
) {
  const router = Router()
  router.post('/', middleware.authenticate, middleware.requireType('instructor'), middleware.validate(createCourseSchema), controller.create)
  router.get('/', controller.listPublished)
  router.get('/:id', controller.getPublishedById)
  router.patch('/:id', middleware.authenticate, middleware.requireType('instructor'), middleware.validate(updateCourseSchema), controller.update)
  router.post('/:id/publish', middleware.authenticate, middleware.requireType('instructor'), middleware.validate(publishCourseSchema), controller.publish)
  router.post(
    '/:id/unpublish',
    middleware.authenticate,
    middleware.requireType('instructor'),
    middleware.validate(unpublishCourseSchema),
    controller.unpublish
  )
  return router
}
