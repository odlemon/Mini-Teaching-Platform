import { ForbiddenError } from '../../lib/errors'
import { ensureFound, ensureOwner } from '../../shared/guards'
import type { CourseRepository } from './courses.repository'

export function createCourseService(courseRepo: CourseRepository) {
  return {
    create(instructorId: string, data: { title: string; description: string; price: number }) {
      return courseRepo.create({ instructorId, ...data })
    },
    listPublished() {
      return courseRepo.listPublished()
    },
    listMine(instructorId: string) {
      return courseRepo.listByInstructor(instructorId)
    },
    getPublishedById(courseId: string) {
      return ensureFound(courseRepo.findPublishedById(courseId), 'Course not found')
    },
    update(courseId: string, requestingUserId: string, data: { title?: string; description?: string; price?: number }) {
      const course = ensureFound(courseRepo.findById(courseId), 'Course not found')
      ensureOwner(course.instructorId, requestingUserId, 'You do not own this course')
      if (course.status !== 'draft') {
        throw new ForbiddenError('Only draft courses can be edited')
      }
      return courseRepo.update(courseId, data)
    },
    publish(courseId: string, requestingUserId: string) {
      const course = ensureFound(courseRepo.findById(courseId), 'Course not found')
      ensureOwner(course.instructorId, requestingUserId, 'You do not own this course')
      return courseRepo.update(courseId, { status: 'published' })
    },
    unpublish(courseId: string, requestingUserId: string) {
      const course = ensureFound(courseRepo.findById(courseId), 'Course not found')
      ensureOwner(course.instructorId, requestingUserId, 'You do not own this course')
      if (course.status !== 'published') {
        throw new ForbiddenError('Only published courses can be unpublished')
      }
      return courseRepo.update(courseId, { status: 'draft' })
    }
  }
}

export type CourseService = ReturnType<typeof createCourseService>
