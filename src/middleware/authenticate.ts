import type { RequestHandler } from 'express'
import type { JwtService, JwtUserPayload } from '../lib/jwt'
import { UnauthorizedError } from '../lib/errors'

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload
    }
  }
}

export function authenticateMiddleware(jwtService: JwtService): RequestHandler {
  return (req, _res, next) => {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) {
      next(new UnauthorizedError('Missing Bearer token'))
      return
    }
    const token = header.slice('Bearer '.length)
    req.user = jwtService.verify(token)
    next()
  }
}
