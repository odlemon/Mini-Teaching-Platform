import { ConflictError, ForbiddenError } from '../../lib/errors'
import { ensureFound, ensureOwner, ensureStatus } from '../../shared/guards'
import type { CourseRepository } from '../courses/courses.repository'
import type { EnrollmentRepository } from '../enrollments/enrollments.repository'
import type { SessionRepository } from './sessions.repository'
import type { Session } from './sessions.types'

export function createSessionService(
  sessionRepo: SessionRepository,
  courseRepo: CourseRepository,
  enrollmentRepo: EnrollmentRepository
) {
  return {
    create(courseId: string, instructorId: string, data: { scheduledAt: string; durationMins: number }) {
      const course = ensureFound(courseRepo.findById(courseId), 'Course not found')
      ensureOwner(course.instructorId, instructorId, 'You do not own this course')
      if (enrollmentRepo.countForCourse(courseId) < 1) {
        throw new ConflictError('At least one student must be enrolled before you can schedule a session')
      }
      return sessionRepo.create({ courseId, instructorId, ...data })
    },
    listForRequester(
      requestingUser: { userId: string; role: 'admin' | 'user'; type: 'student' | 'instructor' | null },
      filters: { instructorId?: string; status?: Session['status'] }
    ) {
      if (requestingUser.role === 'admin') {
        return sessionRepo.list(filters)
      }
      if (requestingUser.type !== 'instructor') {
        throw new ForbiddenError()
      }
      if (filters.instructorId && filters.instructorId !== requestingUser.userId) {
        throw new ForbiddenError()
      }
      return sessionRepo.list({ instructorId: requestingUser.userId, status: filters.status })
    },
    complete(sessionId: string, instructorId: string) {
      const session = ensureFound(sessionRepo.findById(sessionId), 'Session not found')
      ensureOwner(session.instructorId, instructorId, 'You do not own this session')
      ensureStatus(session.status, 'scheduled', 'Session is not in scheduled status')
      return sessionRepo.update(sessionId, { status: 'completed' })
    }
  }
}

export type SessionService = ReturnType<typeof createSessionService>
