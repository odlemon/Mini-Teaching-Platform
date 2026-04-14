import type { Request, Response } from 'express'
import { paramId, sendCreated, sendOk } from '../../shared/http'
import type { EnrollmentService } from './enrollments.service'

export function createEnrollmentController(enrollmentService: EnrollmentService) {
  return {
    enroll: (req: Request, res: Response) => {
      const data = enrollmentService.enroll(req.user!.userId, paramId(req.params))
      sendCreated(res, data)
    },
    listMine: (req: Request, res: Response) => {
      const data = enrollmentService.listMine(req.user!.userId)
      sendOk(res, data)
    }
  }
}

export type EnrollmentController = ReturnType<typeof createEnrollmentController>
