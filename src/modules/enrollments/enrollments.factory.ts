import type { CourseRepository } from '../courses/courses.repository'
import type { DbContext } from '../../config/database'
import { createEnrollmentController } from './enrollments.controller'
import { createEnrollmentRepository } from './enrollments.repository'
import { createEnrollmentService } from './enrollments.service'

export function createEnrollmentsModule(db: DbContext, courseRepo: CourseRepository) {
  const repository = createEnrollmentRepository(db)
  const service = createEnrollmentService(repository, courseRepo)
  const controller = createEnrollmentController(service)
  return { repository, service, controller }
}
