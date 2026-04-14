import type { Request, Response } from 'express'
import { sendCreated, sendOk } from '../../shared/http'
import type { AuthService } from './auth.service'

export function createAuthController(authService: AuthService) {
  return {
    register: async (req: Request, res: Response) => {
      const data = await authService.register(req.body)
      sendCreated(res, data)
    },
    login: async (req: Request, res: Response) => {
      const data = await authService.login(req.body)
      sendOk(res, data)
    },
    me: (req: Request, res: Response) => {
      const data = authService.me(req.user!.userId)
      sendOk(res, data)
    }
  }
}

export type AuthController = ReturnType<typeof createAuthController>
