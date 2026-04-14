import type { Request, Response } from 'express'
import { paramId, sendCreated, sendOk } from '../../shared/http'
import type { SessionService } from './sessions.service'
import type { Session } from './sessions.types'

export function createSessionController(sessionService: SessionService) {
  return {
    createUnderCourse: (req: Request, res: Response) => {
      const session = sessionService.create(paramId(req.params, 'courseId'), req.user!.userId, req.body)
      sendCreated(res, session)
    },
    listMine: (req: Request, res: Response) => {
      const status = req.query.status as Session['status'] | undefined
      const instructorId = req.query.instructorId as string | undefined
      const sessions = sessionService.listForRequester(req.user!, { instructorId, status })
      sendOk(res, sessions)
    },
    complete: (req: Request, res: Response) => {
      const session = sessionService.complete(paramId(req.params), req.user!.userId)
      sendOk(res, session)
    }
  }
}

export type SessionController = ReturnType<typeof createSessionController>
