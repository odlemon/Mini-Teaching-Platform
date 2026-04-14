import { and, count, eq, sql } from 'drizzle-orm'
import type { DbContext } from '../../config/database'
import { coursesTable, enrollmentsTable, sessionsTable, usersTable } from '../../config/schema'
import { createId } from '../../shared/id'
import { nowIso } from '../../shared/time'
import type { Enrollment } from './enrollments.types'

export function createEnrollmentRepository(db: DbContext) {
  return {
    create(studentId: string, courseId: string): Enrollment {
      const row: Enrollment = {
        id: createId(),
        studentId,
        courseId,
        enrolledAt: nowIso()
      }
      db.orm.insert(enrollmentsTable).values(row).run()
      return row
    },
    findByStudentAndCourse(studentId: string, courseId: string) {
      return db.orm
        .select()
        .from(enrollmentsTable)
        .where(and(eq(enrollmentsTable.studentId, studentId), eq(enrollmentsTable.courseId, courseId)))
        .get()
    },
    countForCourse(courseId: string): number {
      const row = db.orm
        .select({ c: count() })
        .from(enrollmentsTable)
        .where(eq(enrollmentsTable.courseId, courseId))
        .get()
      return Number(row?.c ?? 0)
    },
    listStudentEnrollmentsWithSessions(studentId: string) {
      const enrollments = db.orm.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, studentId)).all()
      return enrollments.map((enrollment) => {
        const course = db.orm
          .select({
            id: coursesTable.id,
            instructorId: coursesTable.instructorId,
            instructorName: sql<string>`trim(coalesce(${usersTable.firstName}, '') || ' ' || coalesce(${usersTable.lastName}, ''))`,
            title: coursesTable.title,
            description: coursesTable.description,
            price: coursesTable.price,
            status: coursesTable.status,
            createdAt: coursesTable.createdAt
          })
          .from(coursesTable)
          .innerJoin(usersTable, eq(coursesTable.instructorId, usersTable.id))
          .where(eq(coursesTable.id, enrollment.courseId))
          .get()
        const sessions = db.orm.select().from(sessionsTable).where(eq(sessionsTable.courseId, enrollment.courseId)).all()
        return {
          ...enrollment,
          course,
          sessions
        }
      })
    }
  }
}

export type EnrollmentRepository = ReturnType<typeof createEnrollmentRepository>
