import type { DbContext } from '../../config/database'
import { createCourseController } from './courses.controller'
import { createCourseRepository } from './courses.repository'
import { createCourseService } from './courses.service'

export function createCoursesModule(db: DbContext) {
  const repository = createCourseRepository(db)
  const service = createCourseService(repository)
  const controller = createCourseController(service)
  return { repository, service, controller }
}
