import type { RequestHandler } from 'express'
import type { ZodSchema } from 'zod'
import { ValidationError } from './errors'

export function validateMiddleware(schema: ZodSchema): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body ?? {})
    if (!parsed.success) {
      next(new ValidationError(parsed.error.issues.map((i) => i.message).join(', ')))
      return
    }
    req.body = parsed.data
    next()
  }
}
