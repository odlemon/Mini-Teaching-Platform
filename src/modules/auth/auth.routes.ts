import { Router } from 'express'
import type { MiddlewareFactory } from '../../middleware/middlewareFactory'
import { loginSchema, registerSchema } from './auth.schemas'
import type { AuthController } from './auth.controller'

export function createAuthRouter(controller: AuthController, middleware: MiddlewareFactory) {
  const router = Router()
  router.post('/register', middleware.validate(registerSchema), controller.register)
  router.post('/login', middleware.validate(loginSchema), controller.login)
  router.get('/me', middleware.authenticate, controller.me)
  return router
}
