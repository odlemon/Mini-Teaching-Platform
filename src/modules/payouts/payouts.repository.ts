import { eq } from 'drizzle-orm'
import type { DbContext } from '../../config/database'
import { payoutRequestsTable } from '../../config/schema'
import { createId } from '../../shared/id'
import { nowIso } from '../../shared/time'
import type { PayoutRequest } from './payouts.types'

interface EligibleSession {
  sessionId: string
  coursePrice: number
}

export function createPayoutRepository(db: DbContext) {
  return {
    getEligibleSessions(instructorId: string): EligibleSession[] {
      const stmt = db.client.prepare(
        `SELECT s.id as sessionId, c.price as coursePrice
         FROM sessions s
         INNER JOIN courses c ON c.id = s.course_id
         WHERE s.instructor_id = ?
           AND s.status = 'completed'
           AND s.payout_request_id IS NULL
           AND EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.id)`
      )
      return stmt.all(instructorId) as EligibleSession[]
    },
    createRequest(instructorId: string, amount: number, sessionIds: string[]): PayoutRequest {
      const row = {
        id: createId(),
        instructorId,
        amount,
        status: 'pending' as const,
        sessionIds: JSON.stringify(sessionIds),
        requestedAt: nowIso(),
        resolvedAt: null as string | null
      }
      const transaction = db.client.transaction(() => {
        db.orm.insert(payoutRequestsTable).values(row).run()
        for (const sessionId of sessionIds) {
          db.client
            .prepare(
              `UPDATE sessions
               SET payout_request_id=?
               WHERE id=? AND instructor_id=?`
            )
            .run(row.id, sessionId, instructorId)
        }
      })
      transaction()
      return {
        id: row.id,
        instructorId: row.instructorId,
        amount: row.amount,
        status: row.status,
        sessionIds,
        requestedAt: row.requestedAt,
        resolvedAt: row.resolvedAt
      }
    },
    findById(id: string): PayoutRequest | undefined {
      const row = db.orm.select().from(payoutRequestsTable).where(eq(payoutRequestsTable.id, id)).get()
      if (!row) {
        return undefined
      }
      return {
        id: row.id,
        instructorId: row.instructorId,
        amount: row.amount,
        status: row.status,
        sessionIds: JSON.parse(row.sessionIds) as string[],
        requestedAt: row.requestedAt,
        resolvedAt: row.resolvedAt ?? null
      }
    },
    listRequests(filters: { instructorId?: string; status?: 'pending' | 'approved' | 'rejected' }) {
      let sql = `SELECT * FROM payout_requests WHERE 1=1`
      const params: string[] = []
      if (filters.instructorId) {
        sql += ` AND instructor_id = ?`
        params.push(filters.instructorId)
      }
      if (filters.status) {
        sql += ` AND status = ?`
        params.push(filters.status)
      }
      sql += ` ORDER BY requested_at DESC`
      const rows = db.client.prepare(sql).all(...params) as Array<{
        id: string
        instructor_id: string
        amount: number
        status: 'pending' | 'approved' | 'rejected'
        session_ids: string
        requested_at: string
        resolved_at: string | null
      }>
      return rows.map((row) => ({
        id: row.id,
        instructorId: row.instructor_id,
        amount: row.amount,
        status: row.status,
        sessionIds: JSON.parse(row.session_ids) as string[],
        requestedAt: row.requested_at,
        resolvedAt: row.resolved_at
      }))
    },
    approveRequest(requestId: string, sessionIds: string[]) {
      const now = nowIso()
      const transaction = db.client.transaction(() => {
        db.client.prepare(`UPDATE payout_requests SET status='approved', resolved_at=? WHERE id=?`).run(now, requestId)
        for (const sessionId of sessionIds) {
          db.client
            .prepare(`UPDATE sessions SET status='paid', payout_request_id=? WHERE id=?`)
            .run(requestId, sessionId)
        }
      })
      transaction()
    },
    rejectRequest(requestId: string, sessionIds: string[]) {
      const now = nowIso()
      const transaction = db.client.transaction(() => {
        db.client
          .prepare(`UPDATE payout_requests SET status='rejected', resolved_at=? WHERE id=?`)
          .run(now, requestId)
        for (const sessionId of sessionIds) {
          db.client
            .prepare(
              `UPDATE sessions
               SET payout_request_id=NULL
               WHERE id=? AND payout_request_id=?`
            )
            .run(sessionId, requestId)
        }
      })
      transaction()
    }
  }
}

export type PayoutRepository = ReturnType<typeof createPayoutRepository>
