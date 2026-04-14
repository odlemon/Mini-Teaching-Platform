import type { ZodSchema } from 'zod'
import type { JwtService } from '../lib/jwt'
import { authenticateMiddleware } from './authenticate'
import { requireRoleMiddleware, requireTypeMiddleware } from './authorize'
import { validateMiddleware } from '../lib/validate'

export function createMiddlewareFactory(jwtService: JwtService) {
  return {
    authenticate: authenticateMiddleware(jwtService),
    requireRole: (role: 'admin' | 'user') => requireRoleMiddleware(role),
    requireType: (type: 'student' | 'instructor') => requireTypeMiddleware(type),
    validate: (schema: ZodSchema) => validateMiddleware(schema)
  }
}

export type MiddlewareFactory = ReturnType<typeof createMiddlewareFactory>
