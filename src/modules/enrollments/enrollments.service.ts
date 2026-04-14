import { ConflictError } from '../../lib/errors'
import { ensureFound } from '../../shared/guards'
import type { CourseRepository } from '../courses/courses.repository'
import type { EnrollmentRepository } from './enrollments.repository'

export function createEnrollmentService(enrollmentRepo: EnrollmentRepository, courseRepo: CourseRepository) {
  return {
    enroll(studentId: string, courseId: string) {
      ensureFound(courseRepo.findPublishedById(courseId), 'Course not found')
      const existing = enrollmentRepo.findByStudentAndCourse(studentId, courseId)
      if (existing) {
        throw new ConflictError('Already enrolled')
      }
      return enrollmentRepo.create(studentId, courseId)
    },
    listMine(studentId: string) {
      return enrollmentRepo.listStudentEnrollmentsWithSessions(studentId)
    }
  }
}

export type EnrollmentService = ReturnType<typeof createEnrollmentService>
