import type { Request, Response } from 'express'
import { paramId, sendCreated, sendOk } from '../../shared/http'
import type { CourseService } from './courses.service'

export function createCourseController(courseService: CourseService) {
  return {
    create: (req: Request, res: Response) => {
      const data = courseService.create(req.user!.userId, req.body)
      sendCreated(res, data)
    },
    listPublished: (_req: Request, res: Response) => {
      sendOk(res, courseService.listPublished())
    },
    listMine: (req: Request, res: Response) => {
      sendOk(res, courseService.listMine(req.user!.userId))
    },
    getPublishedById: (req: Request, res: Response) => {
      sendOk(res, courseService.getPublishedById(paramId(req.params)))
    },
    update: (req: Request, res: Response) => {
      const data = courseService.update(paramId(req.params), req.user!.userId, req.body)
      sendOk(res, data)
    },
    publish: (req: Request, res: Response) => {
      const data = courseService.publish(paramId(req.params), req.user!.userId)
      sendOk(res, data)
    },
    unpublish: (req: Request, res: Response) => {
      const data = courseService.unpublish(paramId(req.params), req.user!.userId)
      sendOk(res, data)
    }
  }
}

export type CourseController = ReturnType<typeof createCourseController>
