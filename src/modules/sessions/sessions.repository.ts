import { and, eq } from 'drizzle-orm'
import type { DbContext } from '../../config/database'
import { sessionsTable } from '../../config/schema'
import { createId } from '../../shared/id'
import { nowIso } from '../../shared/time'
import type { Session } from './sessions.types'

export function createSessionRepository(db: DbContext) {
  return {
    create(input: { courseId: string; instructorId: string; scheduledAt: string; durationMins: number }): Session {
      const row: Session = {
        id: createId(),
        courseId: input.courseId,
        instructorId: input.instructorId,
        scheduledAt: input.scheduledAt,
        durationMins: input.durationMins,
        status: 'scheduled',
        payoutRequestId: null,
        createdAt: nowIso()
      }
      db.orm.insert(sessionsTable).values({
        ...row,
        payoutRequestId: row.payoutRequestId
      }).run()
      return row
    },
    findById(id: string): Session | undefined {
      return db.orm.select().from(sessionsTable).where(eq(sessionsTable.id, id)).get()
    },
    list(filters: { instructorId?: string; status?: Session['status'] }) {
      if (!filters.instructorId && !filters.status) {
        return db.orm.select().from(sessionsTable).all()
      }
      if (filters.instructorId && filters.status) {
        return db.orm
          .select()
          .from(sessionsTable)
          .where(and(eq(sessionsTable.instructorId, filters.instructorId), eq(sessionsTable.status, filters.status)))
          .all()
      }
      if (filters.instructorId) {
        return db.orm.select().from(sessionsTable).where(eq(sessionsTable.instructorId, filters.instructorId)).all()
      }
      return db.orm.select().from(sessionsTable).where(eq(sessionsTable.status, filters.status!)).all()
    },
    update(id: string, data: Partial<Pick<Session, 'status' | 'payoutRequestId'>>) {
      db.orm.update(sessionsTable).set(data).where(eq(sessionsTable.id, id)).run()
      return db.orm.select().from(sessionsTable).where(eq(sessionsTable.id, id)).get()!
    }
  }
}

export type SessionRepository = ReturnType<typeof createSessionRepository>
