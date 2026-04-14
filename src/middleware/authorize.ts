import type { RequestHandler } from 'express'
import { ForbiddenError, UnauthorizedError } from '../lib/errors'

export function requireRoleMiddleware(role: 'admin' | 'user'): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(new UnauthorizedError())
      return
    }
    if (req.user.role !== role) {
      next(new ForbiddenError())
      return
    }
    next()
  }
}

export function requireTypeMiddleware(type: 'student' | 'instructor'): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(new UnauthorizedError())
      return
    }
    if (req.user.type !== type) {
      next(new ForbiddenError())
      return
    }
    next()
  }
}
