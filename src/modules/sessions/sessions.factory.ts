import type { CourseRepository } from '../courses/courses.repository'
import type { EnrollmentRepository } from '../enrollments/enrollments.repository'
import type { DbContext } from '../../config/database'
import { createSessionController } from './sessions.controller'
import { createSessionRepository } from './sessions.repository'
import { createSessionService } from './sessions.service'

export function createSessionsModule(
  db: DbContext,
  courseRepo: CourseRepository,
  enrollmentRepo: EnrollmentRepository
) {
  const repository = createSessionRepository(db)
  const service = createSessionService(repository, courseRepo, enrollmentRepo)
  const controller = createSessionController(service)
  return { repository, service, controller }
}
